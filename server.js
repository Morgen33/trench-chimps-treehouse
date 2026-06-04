const express = require('express');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3334;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API: Get current server layout
app.get('/api/layout', (req, res) => {
  const layoutPath = path.join(__dirname, 'server_layout.json');
  fs.readFile(layoutPath, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read server layout.' });
    }
    try {
      const layout = JSON.parse(data);
      res.json(layout);
    } catch (parseErr) {
      res.status(500).json({ error: 'Invalid JSON format in server layout file.' });
    }
  });
});

// API: Save server layout
app.post('/api/layout', (req, res) => {
  const layoutPath = path.join(__dirname, 'server_layout.json');
  const newLayout = req.body;

  if (!newLayout || typeof newLayout !== 'object') {
    return res.status(400).json({ error: 'Invalid layout configuration.' });
  }

  fs.writeFile(layoutPath, JSON.stringify(newLayout, null, 2), 'utf8', (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to save server layout.' });
    }
    res.json({ message: 'Server layout saved successfully.' });
  });
});

// API: List templates
app.get('/api/templates', (req, res) => {
  const templatesDir = path.join(__dirname, 'templates');
  fs.readdir(templatesDir, (err, files) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to list templates.' });
    }
    // Filter out only markdown files
    const mdFiles = files.filter(f => f.endsWith('.md'));
    res.json({ templates: mdFiles });
  });
});

// API: Get template content
app.get('/api/templates/:name', (req, res) => {
  const templateName = req.params.name;
  if (!templateName.endsWith('.md')) {
    return res.status(400).json({ error: 'Invalid template name. Only .md files allowed.' });
  }
  const filePath = path.join(__dirname, 'templates', templateName);
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      return res.status(404).json({ error: `Template '${templateName}' not found.` });
    }
    res.json({ name: templateName, content: data });
  });
});

// API: Save template content
app.post('/api/templates/:name', (req, res) => {
  const templateName = req.params.name;
  const { content } = req.body;

  if (!templateName.endsWith('.md')) {
    return res.status(400).json({ error: 'Invalid template name. Only .md files allowed.' });
  }
  if (content === undefined || typeof content !== 'string') {
    return res.status(400).json({ error: 'Content must be a string.' });
  }

  const filePath = path.join(__dirname, 'templates', templateName);
  fs.writeFile(filePath, content, 'utf8', (err) => {
    if (err) {
      return res.status(500).json({ error: `Failed to save template '${templateName}'.` });
    }
    res.json({ message: `Template '${templateName}' saved successfully.` });
  });
});

// API: Upload asset (base64)
app.post('/api/upload', (req, res) => {
  const { name, data } = req.body;
  if (!name || !data) {
    return res.status(400).json({ error: 'Name and base64 data required.' });
  }

  const assetsDir = path.join(__dirname, 'public', 'assets');
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
  }

  const filePath = path.join(assetsDir, name);
  const base64Data = data.replace(/^data:image\/\w+;base64,/, "");
  fs.writeFile(filePath, base64Data, 'base64', (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to save uploaded file.' });
    }
    res.json({ message: `File ${name} uploaded successfully.` });
  });
});

// API: Stream build logs via Server-Sent Events (SSE)
app.get('/api/build/stream', (req, res) => {
  const { token, guildId } = req.query;

  if (!token || !guildId) {
    res.status(400).write('data: {"type":"error", "text":"Missing Bot Token or Guild ID"}\n\n');
    return res.end();
  }

  // Set headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Send initial message
  res.write('data: ' + JSON.stringify({ type: 'system', text: 'Initializing Discord connection...' }) + '\n\n');

  // Spawn build_server.py with -u (unbuffered output)
  const child = spawn('python3', ['-u', 'build_server.py', token, guildId], {
    cwd: __dirname
  });

  child.stdout.on('data', (data) => {
    const lines = data.toString().split('\n');
    lines.forEach(line => {
      if (line.trim()) {
        res.write('data: ' + JSON.stringify({ type: 'stdout', text: line }) + '\n\n');
      }
    });
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().split('\n');
    lines.forEach(line => {
      if (line.trim()) {
        res.write('data: ' + JSON.stringify({ type: 'stderr', text: line }) + '\n\n');
      }
    });
  });

  child.on('close', (code) => {
    res.write('data: ' + JSON.stringify({ type: 'close', code }) + '\n\n');
    res.end();
  });

  // If client disconnects, terminate child process
  req.on('close', () => {
    child.kill();
  });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`[+] Server running at http://127.0.0.1:${PORT}`);
});
