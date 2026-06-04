#!/bin/bash

# Exit on error
set -e

echo "🌴 Starting Trench Chimps Treehouse Deployment Script..."
echo "--------------------------------------------------------"

# 1. Initialize Git
if [ ! -d ".git" ]; then
  echo "[*] Initializing Git repository..."
  git init
else
  echo "[*] Git repository already initialized."
fi

# Add files
echo "[*] Staging files..."
git add .

# Commit
echo "[*] Committing files..."
git commit -m "Initial commit of Trench Chimps Treehouse Architect & Control Center" || echo "[*] Nothing new to commit"

# 2. GitHub CLI Creation
echo "--------------------------------------------------------"
if command -v gh &> /dev/null; then
  echo "[*] Creating GitHub repository 'trench-chimps-treehouse'..."
  # Check if remote already exists
  if git remote | grep -q "origin"; then
    echo "[*] Git remote 'origin' already exists, attempting to push..."
    git push -u origin main || git push -u origin master
  else
    # Create the repository and push
    gh repo create trench-chimps-treehouse --public --source=. --remote=origin --push
    echo "✅ GitHub repository created and code pushed successfully!"
  fi
else
  echo "⚠️ GitHub CLI (gh) not found in system path."
  echo "Please push this repository to GitHub manually."
fi

# 3. Vercel Deployment
echo "--------------------------------------------------------"
if command -v vercel &> /dev/null; then
  echo "[*] Deploying static preview to Vercel..."
  # Run vercel deploy with production flag and automatic defaults selection
  vercel --prod --yes
  echo "✅ Vercel deployment completed successfully!"
else
  echo "⚠️ Vercel CLI (vercel) not found in system path."
  echo "Please install Vercel CLI (npm i -g vercel) or import the project directly in the Vercel dashboard at https://vercel.com/new"
fi

echo "--------------------------------------------------------"
echo "🌴 Setup complete!"
