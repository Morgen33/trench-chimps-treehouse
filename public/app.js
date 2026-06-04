// Global State Variables
let currentLayout = null;
let currentTemplates = [];
let activeTemplateName = "";
let walletConnected = false;
let mockChimpBalance = 0;
let discordActiveChannel = "rules-and-safety";
let apiAvailable = false;

// Default layouts schema fallback
const DEFAULT_SCHEMA = {
  "server_name": "Trench Chimps | NXT Wave",
  "theme": "Jungle & Military Trench",
  "roles": [
    { "name": "NXT Wave (Founder)", "color": "#FF4500", "hoist": true, "mentionable": true, "permissions": ["ADMINISTRATOR"], "description": "Project founders and creators." },
    { "name": "Chimp Commander (Mod)", "color": "#FFD700", "hoist": true, "mentionable": true, "permissions": ["MANAGE_MESSAGES", "MUTE_MEMBERS", "KICK_MEMBERS", "BAN_MEMBERS", "VIEW_AUDIT_LOG"], "description": "Community moderators." },
    { "name": "Collab Manager", "color": "#9370DB", "hoist": true, "mentionable": false, "permissions": ["MANAGE_MESSAGES"], "description": "Handles collaborations and whitelist giveaways." },
    { "name": "Trench Bot", "color": "#708090", "hoist": false, "mentionable": false, "permissions": ["MANAGE_CHANNELS", "MANAGE_ROLES", "SEND_MESSAGES"], "description": "Integration and security bots." },
    { "name": "Elite Chimp (Whale)", "color": "#00FFFF", "hoist": true, "mentionable": false, "permissions": ["SEND_MESSAGES", "EMBED_LINKS", "ATTACH_FILES"], "description": "Verified holders of 5+ Trench Chimps NFTs." },
    { "name": "Trench Chimp (Holder)", "color": "#32CD32", "hoist": true, "mentionable": false, "permissions": ["SEND_MESSAGES", "EMBED_LINKS", "ATTACH_FILES"], "description": "Verified holders of Trench Chimps NFT." },
    { "name": "Allowlisted Chimp", "color": "#FF69B4", "hoist": true, "mentionable": false, "permissions": ["SEND_MESSAGES"], "description": "Pre-mint OG status members." },
    { "name": "Verified Human", "color": "#FFFFFF", "hoist": false, "mentionable": false, "permissions": ["SEND_MESSAGES"], "description": "Users who completed Captcha verification. Link sharing is disabled by default." }
  ],
  "categories": [
    {
      "name": "📌 INFORMATION",
      "channels": [
        { "name": "🚧┃rules-and-safety", "type": "text", "topic": "Official server rules and safety warnings." },
        { "name": "📢┃announcements", "type": "text", "topic": "Important news regarding Trench Chimps." },
        { "name": "🔗┃official-links", "type": "text", "topic": "The ONLY source of real links. Do not trust links anywhere else!" },
        { "name": "🍌┃sneak-peeks", "type": "text", "topic": "Exclusive previews of the art and project features." },
        { "name": "🙋┃faq", "type": "text", "topic": "Frequently asked questions about Trench Chimps." }
      ]
    },
    {
      "name": "🚪 ENTRY WAY",
      "channels": [
        { "name": "🔒┃verify-here", "type": "text", "topic": "Complete CAPTCHA verification to access the server." },
        { "name": "🔑┃holder-verify", "type": "text", "topic": "Link your Ethereum wallet here to get your Holder roles." }
      ]
    },
    {
      "name": "💬 TRENCH LOUNGE",
      "channels": [
        { "name": "💬┃general-chat", "type": "text", "topic": "Main hub for the Trench Chimps community." },
        { "name": "🔥┃hype-and-memes", "type": "text", "topic": "Share your best memes and support NXT Wave!" },
        { "name": "🤖┃bot-commands", "type": "text", "topic": "Use bot commands here only." }
      ]
    },
    {
      "name": "🍌 THE TRENCHES (HOLDERS ONLY)",
      "channels": [
        { "name": "🥥┃holder-chat", "type": "text", "topic": "Private hangout space for verified Trench Chimps holders." },
        { "name": "💎┃alpha-lounge", "type": "text", "topic": "Alpha calls, partner whitelist deals, and market insights." },
        { "name": "💡┃feedback-ideas", "type": "text", "topic": "Direct line to NXT Wave team for feedback and ideas." }
      ]
    },
    {
      "name": "🛡️ COMMAND CENTER",
      "channels": [
        { "name": "🚨┃mod-chat", "type": "text", "topic": "Staff room for moderators and founders." },
        { "name": "🪵┃bot-logs", "type": "text", "topic": "Automated logs for moderator actions." }
      ]
    }
  ]
};

// Default templates copy fallback
const DEFAULT_TEMPLATES = {
  "rules.md": `# 🚧 TRENCH CHIMPS SERVER RULES & SAFETY\n\nWelcome to the **Trench Chimps** official Discord server! By participating in this community, you agree to abide by the rules outlined below.\n\n## 📜 Server Rules\n\n### 1. Respect and Inclusivity\n* Treat all community members, moderators, and founders with respect.\n* Harassment, hate speech, racism, sexism, or any form of discrimination will result in an immediate and permanent ban.\n\n### 2. No Spamming or Self-Promotion\n* Do not spam messages, images, or emojis in any channel.\n* Do not advertise other NFT projects, websites, or services in public chats or via Direct Messages (DMs). Self-promotion is strictly bannable.\n\n### 3. Keep Channels On-Topic\n* Use the channels for their intended purposes (e.g., keep general talk in \`#general-chat\` and bot commands in \`#bot-commands\`).\n\n### 4. Direct Messages (DMs) Policy\n* **Staff will NEVER DM you first.**\n* If you receive a DM from anyone claiming to be a founder, moderator, or bot offering a "ninja mint" or asking for seed phrases, it is a **SCAM**. Report them immediately.`,
  "faq.md": `# 🙋 FAQ - FREQUENTLY ASKED QUESTIONS\n\nHere are answers to the most common questions about the Trench Chimps ecosystem.\n\n### Q: What is Trench Chimps?\nTrench Chimps is a collection of 7,676 unique, combat-ready chimpanzee NFTs fighting on the Ethereum blockchain.\n\n### Q: What is the total supply?\nThere will only ever be 7,676 Trench Chimps created.\n\n### Q: When is the mint?\nThe official mint date is TBA (To Be Announced). We will post the exact time and date in \`#announcements\` and on our official Twitter page.`,
  "official_links.md": `# 🔗 OFFICIAL LINKS\n\nPlease bookmark these links and check them here to ensure you are safe from phishing scams. We will NEVER post stealth mints.\n\n• **Official Website**: https://trenchchimps.io\n• **Twitter/X**: https://twitter.com/trenchchimps\n• **OpenSea**: https://opensea.io/collection/trenchchimps\n• **Etherscan Contract**: 0x0F0c3547DE37604F18c6504a520D841288B77c5e`,
  "announcements.md": `# 📢 ANNOUNCEMENTS\n\nKeep an eye on this channel for official updates from the NXT Wave founders.\n\n### 🍌 Sneak Peeks are Live!\nWe have opened the \`#sneak-peeks\` channel. Check out the latest high-fidelity art renders straight from the trenches! Let us know what you think in \`#feedback-ideas\`!`
};

// Mock data for Discord chat simulator
const mockChannelMessages = {
  "rules-and-safety": [
    { author: "Trench Bot", roleColor: "#708090", avatar: "assets/trench_chimp_logo.png", text: "Welcome to the **Trench Chimps** Server Rules channel! Please check the info tab on the dashboard to read the full formatted Rules copy." },
    { author: "NXT Wave", roleColor: "#FF4500", avatar: "assets/trench_chimp_logo.png", text: "Welcome Chimps! 🌴 Secure your account, disable DMs, and NEVER click suspicious links. We will never DM you first!" }
  ],
  "announcements": [
    { author: "NXT Wave", roleColor: "#FF4500", avatar: "assets/trench_chimp_logo.png", text: "📢 **BIG UPDATE**: The Trench Chimps mint is approaching! Total supply 7676 on Ethereum mainnet. Stay locked in for the official mint portal announcements! 🍌" }
  ],
  "official-links": [
    { author: "Trench Bot", roleColor: "#708090", avatar: "assets/trench_chimp_logo.png", text: "🔗 **OFFICIAL TRENCH CHIMPS LINKS**\n\n• Website: https://trenchchimps.io\n• Twitter: https://twitter.com/trenchchimps\n• OpenSea: https://opensea.io/collection/trenchchimps" }
  ],
  "sneak-peeks": [
    { author: "NXT Wave", roleColor: "#FF4500", avatar: "assets/trench_chimp_logo.png", text: "🍌 Here is a sneak peek at one of the legendary 1-of-1 Combat Chimps! Look at this military gear:", embed: { title: "Chimp #4289 (Legendary)", desc: "Traits: Military Helmet, Night Vision Goggles, Golden Banana, Jungle Camo Vest." } }
  ],
  "faq": [
    { author: "Trench Bot", roleColor: "#708090", avatar: "assets/trench_chimp_logo.png", text: "Check out the #faq copy template in the dashboard tab for comprehensive answers regarding supply, mint price, and launch dates!" }
  ],
  "verify-here": [
    { author: "Wick Bot", roleColor: "#708090", avatar: "assets/trench_chimp_logo.png", text: "Verify your humanity to access the server lounge. Please solve the captcha challenge by typing the characters you see below." }
  ],
  "holder-verify": [
    { author: "Guild Bot", roleColor: "#32CD32", avatar: "assets/trench_chimp_logo.png", embed: { title: "Trench Chimps Wallet Verification", desc: "Unlock the token-gated holder channels inside the Treehouse by verifying your wallet assets.\n\n👉 Connect your wallet in the 'Web3 Verification Portal' tab on this dashboard to simulate this experience!" } }
  ],
  "general-chat": [
    { author: "ChimpSweeper", roleColor: "#FFFFFF", avatar: "assets/trench_chimp_logo.png", text: "Just joined the Trenches! This community is absolutely hyped, NXT Wave cooked with the art style 🔥" },
    { author: "AlphaChimp", roleColor: "#32CD32", avatar: "assets/trench_chimp_logo.png", text: "LFG! Floor price is gonna go bananas 🍌" },
    { author: "BananaPeeler", roleColor: "#FFFFFF", avatar: "assets/trench_chimp_logo.png", text: "Cannot wait for the collabland integrations. Got my wallet ready for verify." }
  ],
  "hype-and-memes": [
    { author: "MemeLord", roleColor: "#FFFFFF", avatar: "assets/trench_chimp_logo.png", text: "Me waiting for the Trench Chimps mint date like:" }
  ],
  "bot-commands": [
    { author: "ChimpSweeper", roleColor: "#FFFFFF", avatar: "assets/trench_chimp_logo.png", text: "!rank" },
    { author: "Carl-bot", roleColor: "#708090", avatar: "assets/trench_chimp_logo.png", text: "🤖 ChimpSweeper is currently Rank #42 (Level 3)." }
  ],
  "coconut-holder-chat": [
    { author: "NXT Wave", roleColor: "#FF4500", avatar: "assets/trench_chimp_logo.png", text: "Welcome to the private sanctuary, actual holders! 🥥 We are discussing some exclusive utility drafts here." },
    { author: "ChimpWhale", roleColor: "#00FFFF", avatar: "assets/trench_chimp_logo.png", text: "Feels good in the treehouse. Real utility starts here." }
  ],
  "alpha-lounge": [
    { author: "ChimpWhale", roleColor: "#ffd700", avatar: "assets/trench_chimp_logo.png", text: "Whale alpha alert 🚨 Just heard some whitelist slots opening for the NXT Wave partner project. Post your addresses below." }
  ],
  "feedback-ideas": [
    { author: "Holder01", roleColor: "#32CD32", avatar: "assets/trench_chimp_logo.png", text: "Can we get a custom emoji pack for discord? Camo banana emojis would be dope." }
  ]
};

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  setupTabNavigation();
  checkBackendStatus().then(() => {
    loadServerLayout();
    loadTemplates();
  });
  setupBuilderForm();
  setupTemplatesTab();
  setupWeb3Portal();
  setupAssetUploads();
});

// Check if Express backend is running
function checkBackendStatus() {
  return fetch("/api/layout")
    .then(res => {
      if (res.ok) {
        apiAvailable = true;
        updateSyncStatusUI(true);
      } else {
        throw new Error("API not active");
      }
    })
    .catch(() => {
      apiAvailable = false;
      updateSyncStatusUI(false);
    });
}

function updateSyncStatusUI(online) {
  const statusTag = document.getElementById("syncStatus");
  if (!statusTag) return;
  if (online) {
    statusTag.textContent = "🟢 Live Disk Sync";
    statusTag.className = "status-indicator-tag online";
    statusTag.title = "Connected to Node.js backend. Layout changes will save to server_layout.json directly.";
  } else {
    statusTag.textContent = "📴 Offline Preview Mode";
    statusTag.className = "status-indicator-tag offline";
    statusTag.title = "Running locally in browser. Changes save to local storage. Run 'node server.js' to enable disk saving.";
  }
}

// 1. Navigation Tab Logic
function setupTabNavigation() {
  const tabs = document.querySelectorAll(".nav-tab");
  const contents = document.querySelectorAll(".tab-content");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => c = t.classList.remove("active"));
      contents.forEach(c => c.classList.remove("active"));

      tab.classList.add("active");
      const tabId = tab.getAttribute("data-tab");
      document.getElementById(`content-${tabId}`).classList.add("active");
    });
  });
}

// 2. Custom Banner and Logo Upload Logic
function setupAssetUploads() {
  const logoInput = document.getElementById("logoUploadInput");
  const bannerInput = document.getElementById("bannerUploadInput");
  
  logoInput.addEventListener("change", (e) => {
    handleFileUpload(e.target.files[0], "trench_chimp_logo.png", (base64) => {
      // Update logo image source
      const img = document.getElementById("chimpLogo");
      img.src = base64;
      // Also update in Web3 Portal
      const brands = document.querySelectorAll(".card-brand img");
      brands.forEach(b => b.src = base64);
    });
  });

  bannerInput.addEventListener("change", (e) => {
    handleFileUpload(e.target.files[0], "treehouse_banner.png", (base64) => {
      // Update header banner background
      const header = document.getElementById("appHeader");
      header.style.backgroundImage = `linear-gradient(rgba(18, 25, 20, 0.85), rgba(18, 25, 20, 0.95)), url('${base64}')`;
    });
  });
}

function handleFileUpload(file, destName, onSuccess) {
  if (!file) return;
  
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = function () {
    const base64 = reader.result;
    
    if (apiAvailable) {
      // POST to Express API upload endpoint
      fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: destName, data: base64 })
      })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          alert("Upload failed: " + data.error);
        } else {
          alert(`${destName} uploaded and updated successfully!`);
          if (onSuccess) onSuccess(base64);
        }
      })
      .catch(err => {
        console.error(err);
        alert("Error uploading asset: " + err.message);
      });
    } else {
      // Save locally to localStorage
      localStorage.setItem(`trench_chimps_${destName}`, base64);
      alert(`${destName} updated successfully in Offline Cache!`);
      if (onSuccess) onSuccess(base64);
    }
  };
}

// 3. Automated Discord Server Builder runner
function setupBuilderForm() {
  const form = document.getElementById("builderForm");
  const logPre = document.getElementById("consoleLog");
  const pulse = document.getElementById("consolePulse");
  const buildBtn = document.getElementById("buildButton");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const token = document.getElementById("botToken").value.trim();
    const guildId = document.getElementById("guildId").value.trim();

    if (!token || !guildId) return alert("Please enter both Bot Token and Server ID.");

    // Check if API is available
    if (!apiAvailable) {
      alert("⚠️ Automated Builder is only available in Live mode.\n\nPlease start the server by running 'node server.js' in your terminal and reload the page.");
      return;
    }

    // Reset console UI
    logPre.textContent = "[*] Launching Discord setup runner...\n";
    pulse.classList.remove("inactive");
    pulse.classList.add("active");
    buildBtn.disabled = true;
    buildBtn.textContent = "⚙️ Build in Progress...";

    // Open Server-Sent Events stream
    const eventSource = new EventSource(`/api/build/stream?token=${encodeURIComponent(token)}&guildId=${encodeURIComponent(guildId)}`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "stdout") {
          logPre.textContent += `${data.text}\n`;
        } else if (data.type === "stderr") {
          logPre.textContent += `[-] ERROR: ${data.text}\n`;
        } else if (data.type === "system") {
          logPre.textContent += `[*] SYSTEM: ${data.text}\n`;
        } else if (data.type === "close") {
          logPre.textContent += `\n[+] Build process finished with code ${data.code}.\n`;
          eventSource.close();
          finishBuild();
        } else if (data.type === "error") {
          logPre.textContent += `\n[-] Failed: ${data.text}\n`;
          eventSource.close();
          finishBuild();
        }
        
        // Auto scroll console
        logPre.scrollTop = logPre.scrollHeight;
      } catch (err) {
        console.error("SSE parse error:", err);
      }
    };

    eventSource.onerror = (err) => {
      logPre.textContent += "\n[-] Connection to builder stream lost.\n";
      eventSource.close();
      finishBuild();
    };
  });

  function finishBuild() {
    pulse.classList.remove("active");
    pulse.classList.add("inactive");
    buildBtn.disabled = false;
    buildBtn.textContent = "🛠️ Build Server Layout Now";
  }
}

// 4. Server Architect (Roles & Layout Configurator)
function loadServerLayout() {
  // Load local images if they exist in localStorage
  const localLogo = localStorage.getItem("trench_chimps_trench_chimp_logo.png");
  if (localLogo) {
    document.getElementById("chimpLogo").src = localLogo;
    const brands = document.querySelectorAll(".card-brand img");
    brands.forEach(b => b.src = localLogo);
  }
  const localBanner = localStorage.getItem("trench_chimps_treehouse_banner.png");
  if (localBanner) {
    document.getElementById("appHeader").style.backgroundImage = `linear-gradient(rgba(18, 25, 20, 0.85), rgba(18, 25, 20, 0.95)), url('${localBanner}')`;
  }

  if (apiAvailable) {
    fetch("/api/layout")
      .then(res => res.json())
      .then(data => {
        currentLayout = data;
        renderRolesList();
        renderCategoriesList();
      })
      .catch(err => {
        console.error("Failed to load layout:", err);
        fallbackToLocalStorageLayout();
      });
  } else {
    fallbackToLocalStorageLayout();
  }
}

function fallbackToLocalStorageLayout() {
  const local = localStorage.getItem("trench_chimps_layout");
  if (local) {
    try {
      currentLayout = JSON.parse(local);
    } catch(e) {
      currentLayout = DEFAULT_SCHEMA;
    }
  } else {
    currentLayout = DEFAULT_SCHEMA;
  }
  renderRolesList();
  renderCategoriesList();
}

function renderRolesList() {
  const container = document.getElementById("rolesList");
  container.innerHTML = "";

  if (!currentLayout || !currentLayout.roles) return;

  currentLayout.roles.forEach((role, idx) => {
    const item = document.createElement("div");
    item.className = "role-item";
    
    // Check if role is admin/founder
    const isAdmin = role.permissions.includes("ADMINISTRATOR");
    const metaText = isAdmin ? "Administrator" : `${role.permissions.length} perms`;

    item.innerHTML = `
      <div class="role-info-pill">
        <span class="role-color-dot" style="background-color: ${role.color === "Default" ? "#99aab5" : role.color}"></span>
        <div>
          <span class="role-name" style="color: ${role.color === "Default" ? "#ffffff" : role.color}">${role.name}</span>
          <div class="role-meta">${metaText}</div>
        </div>
      </div>
      <div class="role-actions">
        <button class="btn btn-secondary btn-small" onclick="openEditRole(${idx})">✏️</button>
        <button class="btn btn-secondary btn-small" onclick="deleteRole(${idx})">🗑️</button>
      </div>
    `;
    container.appendChild(item);
  });
}

function renderCategoriesList() {
  const container = document.getElementById("categoriesList");
  container.innerHTML = "";

  if (!currentLayout || !currentLayout.categories) return;

  currentLayout.categories.forEach((cat, catIdx) => {
    const block = document.createElement("div");
    block.className = "category-block";

    block.innerHTML = `
      <div class="category-header">
        <span class="category-name">${cat.name}</span>
        <div class="category-actions">
          <button class="btn btn-secondary btn-small" onclick="openAddChannel(${catIdx})">➕ Add Chan</button>
          <button class="btn btn-secondary btn-small" onclick="deleteCategory(${catIdx})">🗑️</button>
        </div>
      </div>
      <div class="channels-container" id="channels-container-${catIdx}"></div>
    `;

    container.appendChild(block);

    const chanContainer = document.getElementById(`channels-container-${catIdx}`);
    if (cat.channels) {
      cat.channels.forEach((chan, chanIdx) => {
        const row = document.createElement("div");
        row.className = "channel-row";
        row.innerHTML = `
          <div class="channel-info">
            <span class="channel-hash">#</span>
            <span class="channel-name">${chan.name.replace(/[^a-zA-Z0-9-┃]/g, "")}</span>
            <span class="channel-topic-text">${chan.topic || ""}</span>
          </div>
          <div class="channel-actions">
            <button class="btn btn-secondary btn-small" onclick="openEditChannel(${catIdx}, ${chanIdx})">✏️</button>
            <button class="btn btn-secondary btn-small" onclick="deleteChannel(${catIdx}, ${chanIdx})">🗑️</button>
          </div>
        `;
        chanContainer.appendChild(row);
      });
    }
  });
}

// Global scope functions for architect modifications
window.openEditRole = function(idx) {
  const role = currentLayout.roles[idx];
  document.getElementById("editRoleIndex").value = idx;
  document.getElementById("editRoleName").value = role.name;
  document.getElementById("editRoleColor").value = role.color.startsWith("#") ? role.color : "#99aab5";
  document.getElementById("editRoleHoist").checked = role.hoist || false;
  document.getElementById("editRoleMentionable").checked = role.mentionable || false;
  
  document.getElementById("roleModal").classList.add("active");
};

window.deleteRole = function(idx) {
  if (confirm(`Are you sure you want to delete role '${currentLayout.roles[idx].name}'?`)) {
    currentLayout.roles.splice(idx, 1);
    renderRolesList();
  }
};

window.deleteCategory = function(idx) {
  if (confirm(`Are you sure you want to delete category '${currentLayout.categories[idx].name}' and all its channels?`)) {
    currentLayout.categories.splice(idx, 1);
    renderCategoriesList();
  }
};

window.deleteChannel = function(catIdx, chanIdx) {
  const chan = currentLayout.categories[catIdx].channels[chanIdx];
  if (confirm(`Are you sure you want to delete channel '#${chan.name}'?`)) {
    currentLayout.categories[catIdx].channels.splice(chanIdx, 1);
    renderCategoriesList();
  }
};

window.openAddChannel = function(catIdx) {
  const name = prompt("Enter new channel name (lowercase-with-hyphens):");
  if (!name) return;
  const lowercaseName = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  
  currentLayout.categories[catIdx].channels.push({
    name: `💬┃${lowercaseName}`,
    type: "text",
    topic: "Custom channel created by layout architect."
  });
  renderCategoriesList();
};

window.openEditChannel = function(catIdx, chanIdx) {
  const chan = currentLayout.categories[catIdx].channels[chanIdx];
  document.getElementById("editCatIndex").value = catIdx;
  document.getElementById("editChanIndex").value = chanIdx;
  document.getElementById("editChanName").value = chan.name;
  document.getElementById("editChanTopic").value = chan.topic || "";
  
  document.getElementById("channelModal").classList.add("active");
};

// Handle Modals submission
document.getElementById("closeRoleModalBtn").addEventListener("click", () => {
  document.getElementById("roleModal").classList.remove("active");
});
document.getElementById("closeChannelModalBtn").addEventListener("click", () => {
  document.getElementById("channelModal").classList.remove("active");
});

document.getElementById("roleEditForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const idx = parseInt(document.getElementById("editRoleIndex").value);
  currentLayout.roles[idx].name = document.getElementById("editRoleName").value;
  currentLayout.roles[idx].color = document.getElementById("editRoleColor").value;
  currentLayout.roles[idx].hoist = document.getElementById("editRoleHoist").checked;
  currentLayout.roles[idx].mentionable = document.getElementById("editRoleMentionable").checked;

  renderRolesList();
  document.getElementById("roleModal").classList.remove("active");
});

document.getElementById("channelEditForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const catIdx = parseInt(document.getElementById("editCatIndex").value);
  const chanIdx = parseInt(document.getElementById("editChanIndex").value);
  currentLayout.categories[catIdx].channels[chanIdx].name = document.getElementById("editChanName").value;
  currentLayout.categories[catIdx].channels[chanIdx].topic = document.getElementById("editChanTopic").value;

  renderCategoriesList();
  document.getElementById("channelModal").classList.remove("active");
});

// Add custom elements button
document.getElementById("addRoleBtn").addEventListener("click", () => {
  const name = prompt("Enter new role name:");
  if (!name) return;
  currentLayout.roles.push({
    name: name,
    color: "#ffffff",
    hoist: false,
    mentionable: false,
    permissions: ["SEND_MESSAGES"],
    description: "Custom role created by layout architect."
  });
  renderRolesList();
});

document.getElementById("addCategoryBtn").addEventListener("click", () => {
  const name = prompt("Enter new category name (UPPERCASE):");
  if (!name) return;
  currentLayout.categories.push({
    name: `📂 ${name.toUpperCase()}`,
    channels: []
  });
  renderCategoriesList();
});

// Save Architect Layout
document.getElementById("saveLayoutBtn").addEventListener("click", () => {
  if (apiAvailable) {
    fetch("/api/layout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(currentLayout)
    })
    .then(res => res.json())
    .then(data => {
      alert("Architect layout saved to server_layout.json successfully!");
    })
    .catch(err => {
      console.error("Save layout failed:", err);
      alert("Failed to save layout.");
    });
  } else {
    // Save to localStorage
    localStorage.setItem("trench_chimps_layout", JSON.stringify(currentLayout));
    alert("Architect layout saved successfully in Offline Cache!");
  }
});

document.getElementById("resetLayoutBtn").addEventListener("click", () => {
  if (confirm("Reset layout to default configuration?")) {
    if (apiAvailable) {
      loadServerLayout();
    } else {
      localStorage.removeItem("trench_chimps_layout");
      currentLayout = DEFAULT_SCHEMA;
      renderRolesList();
      renderCategoriesList();
    }
  }
});

// 5. Copy Templates Editor (Markdown copy files)
function loadTemplates() {
  if (apiAvailable) {
    fetch("/api/templates")
      .then(res => res.json())
      .then(data => {
        currentTemplates = data.templates;
        populateTemplateSelector();
      })
      .catch(err => {
        console.error("Failed to load templates:", err);
        fallbackToDefaultTemplates();
      });
  } else {
    fallbackToDefaultTemplates();
  }
}

function fallbackToDefaultTemplates() {
  currentTemplates = Object.keys(DEFAULT_TEMPLATES);
  populateTemplateSelector();
}

function populateTemplateSelector() {
  const selector = document.getElementById("templateSelector");
  selector.innerHTML = '<option value="">-- Choose a Channel Copy Template --</option>';

  currentTemplates.forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = `#${name.replace(".md", "")}`;
    selector.appendChild(option);
  });
}

function setupTemplatesTab() {
  const selector = document.getElementById("templateSelector");
  const editor = document.getElementById("templateText");
  const preview = document.getElementById("markdownPreview");
  const saveBtn = document.getElementById("saveTemplateBtn");

  selector.addEventListener("change", () => {
    const val = selector.value;
    if (!val) {
      editor.value = "";
      preview.innerHTML = '<p style="color: #a0a0a0; font-style: italic;">Select a template on the left to preview...</p>';
      activeTemplateName = "";
      return;
    }

    if (apiAvailable) {
      fetch(`/api/templates/${val}`)
        .then(res => res.json())
        .then(data => {
          editor.value = data.content;
          activeTemplateName = data.name;
          renderMarkdownPreview(data.content);
        })
        .catch(err => {
          console.error("Failed to fetch template content:", err);
          loadFallbackTemplateContent(val);
        });
    } else {
      loadFallbackTemplateContent(val);
    }
  });

  function loadFallbackTemplateContent(name) {
    const localCopy = localStorage.getItem(`trench_chimps_template_${name}`);
    const text = localCopy !== null ? localCopy : (DEFAULT_TEMPLATES[name] || "");
    editor.value = text;
    activeTemplateName = name;
    renderMarkdownPreview(text);
  }

  editor.addEventListener("input", () => {
    renderMarkdownPreview(editor.value);
  });

  saveBtn.addEventListener("click", () => {
    if (!activeTemplateName) return alert("Please select a template first.");

    if (apiAvailable) {
      fetch(`/api/templates/${activeTemplateName}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editor.value })
      })
      .then(res => res.json())
      .then(data => {
        alert(`Template '${activeTemplateName}' saved successfully!`);
      })
      .catch(err => {
        console.error(err);
        alert("Failed to save template.");
      });
    } else {
      // Save locally to localStorage
      localStorage.setItem(`trench_chimps_template_${activeTemplateName}`, editor.value);
      alert(`Template '${activeTemplateName}' saved in Offline Cache!`);
    }
  });
}

function renderMarkdownPreview(rawMarkdown) {
  const preview = document.getElementById("markdownPreview");
  if (window.marked && window.marked.parse) {
    preview.innerHTML = window.marked.parse(rawMarkdown);
  } else {
    // Fallback if marked library fails to load
    preview.textContent = rawMarkdown;
  }
}

// 6. Web3 simulated wallet verification portal and Discord Mock
function setupWeb3Portal() {
  const connectBtn = document.getElementById("connectWalletBtn");
  const disconnectBtn = document.getElementById("disconnectWalletBtn");
  const stateDisconnected = document.getElementById("walletStateDisconnected");
  const stateConnected = document.getElementById("walletStateConnected");
  const balanceBtns = document.querySelectorAll(".balance-btn");
  const addressDisplay = document.getElementById("walletAddressDisplay");

  connectBtn.addEventListener("click", () => {
    // Simulate Metamask loading
    connectBtn.textContent = "Connecting wallet...";
    connectBtn.disabled = true;

    setTimeout(() => {
      // Simulate signature sign request
      const currentPort = window.location.port || "3334";
      const currentHost = window.location.hostname || "127.0.0.1";
      if (confirm(`Metamask Signature Request:\n\nMessage: Verify wallet ownership to receive Treehouse role in Discord server.\nURI: http://${currentHost}:${currentPort}\nNonce: oxd92c81a\n\nClick OK to sign message (gasless).`)) {
        walletConnected = true;
        connectBtn.textContent = "🔌 Connect Wallet";
        connectBtn.disabled = false;
        
        stateDisconnected.classList.remove("active");
        stateConnected.classList.add("active");
        
        // Random Address generator
        const randomAddr = "0x" + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join("");
        addressDisplay.textContent = randomAddr.substring(0,6) + "..." + randomAddr.substring(36);
        
        // Trigger verification update
        updateVerificationStatus(mockChimpBalance);
      } else {
        connectBtn.textContent = "🔌 Connect Wallet";
        connectBtn.disabled = false;
      }
    }, 800);
  });

  disconnectBtn.addEventListener("click", () => {
    walletConnected = false;
    stateConnected.classList.remove("active");
    stateDisconnected.classList.add("active");
    updateVerificationStatus(0);
  });

  balanceBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      balanceBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      
      const balance = parseInt(btn.getAttribute("data-balance"));
      mockChimpBalance = balance;
      updateVerificationStatus(balance);
    });
  });

  // Setup Simulated Discord Sidebar channel click events
  const channels = document.querySelectorAll(".discord-channel");
  channels.forEach(chan => {
    chan.addEventListener("click", () => {
      channels.forEach(c => c.classList.remove("active"));
      chan.classList.add("active");
      
      // Extract channel name
      const name = chan.textContent.replace(/[^a-zA-Z0-9-┃]/g, "").trim();
      discordActiveChannel = name;
      renderDiscordActiveFeed();
    });
  });

  // Render rules-and-safety on load
  renderDiscordActiveFeed();
}

function updateVerificationStatus(balance) {
  const statusBox = document.getElementById("verifyStatusBox");
  const catHolders = document.getElementById("discordCatHolders");
  const alphaLockIcon = document.getElementById("alphaLockIcon");
  
  if (!walletConnected) {
    statusBox.innerHTML = `
      <p class="status-denied"><strong>🔴 Wallet Disconnected</strong></p>
      <p>Connect your wallet to run verification scan.</p>
    `;
    catHolders.classList.add("locked");
    alphaLockIcon.textContent = "🔒";
    return;
  }

  if (balance === 0) {
    statusBox.innerHTML = `
      <p class="status-denied"><strong>⚠️ 0 Trench Chimps Found</strong></p>
      <p>Status: <span class="glow-tag">Verified Human</span> role granted.</p>
      <small>Holder-only categories remain locked. Buy a Trench Chimp NFT on OpenSea to unlock!</small>
    `;
    catHolders.classList.add("locked");
    alphaLockIcon.textContent = "🔒";
  } else if (balance === 1) {
    statusBox.innerHTML = `
      <p class="status-granted"><strong>✅ 1 Trench Chimp Found!</strong></p>
      <p>Status: <span class="glow-tag">Trench Chimp (Holder)</span> role granted.</p>
      <small>The private holder category 🌴 THE TRENCHES is now unlocked in Discord!</small>
    `;
    catHolders.classList.remove("locked");
    alphaLockIcon.textContent = "🔒"; // Alpha lounge whale only
  } else if (balance >= 5) {
    statusBox.innerHTML = `
      <p class="status-granted"><strong>👑 ${balance} Trench Chimps Found! (Whale)</strong></p>
      <p>Status: <span class="glow-tag">Elite Chimp (Whale)</span> and <span class="glow-tag">Trench Chimp</span> roles granted.</p>
      <small>All categories and the exclusive #alpha-lounge are fully unlocked!</small>
    `;
    catHolders.classList.remove("locked");
    alphaLockIcon.textContent = ""; // Alpha lounge whale unlocked
  }

  // Refresh active channel feed since permissions changed
  renderDiscordActiveFeed();
}

function renderDiscordActiveFeed() {
  const feedTitle = document.getElementById("discordActiveChannelName");
  const feedMessages = document.getElementById("discordFeedMessages");
  
  feedTitle.textContent = discordActiveChannel;
  feedMessages.innerHTML = "";

  // Check if channel is gated and if user has access
  const isHolderGated = ["coconut-holder-chat", "alpha-lounge", "feedback-ideas"].includes(discordActiveChannel);
  const isWhaleGated = "alpha-lounge" === discordActiveChannel;

  if (isHolderGated && (!walletConnected || mockChimpBalance < 1)) {
    feedMessages.innerHTML = `
      <div class="msg-item" style="justify-content: center; align-items: center; height: 100%; flex-direction: column; text-align: center;">
        <span style="font-size: 3rem;">🔒</span>
        <h3 style="color: #fff; margin-top: 10px;">This Channel is Token-Gated</h3>
        <p style="color: var(--discord-text-muted); font-size: 0.85rem; max-width: 300px; margin-top: 5px;">
          You need to verify ownership of at least 1 Trench Chimp NFT to view channels in <strong>THE TRENCHES</strong>.
        </p>
      </div>
    `;
    return;
  }

  if (isWhaleGated && (!walletConnected || mockChimpBalance < 5)) {
    feedMessages.innerHTML = `
      <div class="msg-item" style="justify-content: center; align-items: center; height: 100%; flex-direction: column; text-align: center;">
        <span style="font-size: 3rem;">👑</span>
        <h3 style="color: #fff; margin-top: 10px;">Whales Only Lounge</h3>
        <p style="color: var(--discord-text-muted); font-size: 0.85rem; max-width: 300px; margin-top: 5px;">
          This channel is gated to <strong>Elite Chimps</strong>. You must hold at least 5 Trench Chimps NFTs to enter.
        </p>
      </div>
    `;
    return;
  }

  // Render normal messages
  const msgs = mockChannelMessages[discordActiveChannel] || [
    { author: "Trench Bot", roleColor: "#708090", avatar: "assets/trench_chimp_logo.png", text: "Welcome to the beginning of the channel feed!" }
  ];

  msgs.forEach(msg => {
    const item = document.createElement("div");
    item.className = "msg-item";

    let embedHtml = "";
    if (msg.embed) {
      embedHtml = `
        <div class="discord-embed">
          <div class="embed-title">${msg.embed.title}</div>
          <div class="embed-desc">${msg.embed.desc}</div>
        </div>
      `;
    }

    item.innerHTML = `
      <img src="${msg.avatar}" alt="Avatar" class="msg-avatar">
      <div class="msg-content">
        <div class="msg-author-time">
          <span class="msg-author" style="color: ${msg.roleColor};">${msg.author}</span>
          <span class="msg-time">Today at 2:15 PM</span>
        </div>
        <div class="msg-text">${msg.text ? formatDiscordMarkdown(msg.text) : ""}</div>
        ${embedHtml}
      </div>
    `;

    feedMessages.appendChild(item);
  });

  // Auto scroll feed
  feedMessages.scrollTop = feedMessages.scrollHeight;
}

// Simple Discord-like markdown formatter
function formatDiscordMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}
