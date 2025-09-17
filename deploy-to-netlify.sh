#!/bin/bash

# StreetWise Campus Trade Market - Netlify Deployment Script
echo "🚀 Deploying StreetWise Campus Trade Market to Netlify..."

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo "❌ Netlify CLI not found. Installing..."
    npm install -g netlify-cli
fi

# Check if user is logged in
if ! netlify status &> /dev/null; then
    echo "🔐 Please login to Netlify..."
    netlify login
fi

# Create .gitignore if it doesn't exist
if [ ! -f .gitignore ]; then
    echo "📝 Creating .gitignore..."
    cat > .gitignore << EOF
node_modules/
.env
uploads/
logs/
*.log
.DS_Store
.vscode/
.idea/
EOF
fi

# Initialize git if not already done
if [ ! -d .git ]; then
    echo "📦 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit - StreetWise Campus Trade Market"
fi

# Deploy to Netlify
echo "🌐 Deploying to Netlify..."
netlify deploy --prod --dir .

echo "✅ Deployment complete!"
echo "📱 Your site is now live on Netlify!"
echo "🔗 Check your Netlify dashboard for the URL"
