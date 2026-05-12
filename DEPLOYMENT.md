# Card Game Tracker - Deployment Guide

This guide will help you deploy your Card Game Tracker website to the internet.

## Quick Overview

Your app is built with:
- **React** - JavaScript framework for building the UI
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Fast build tool
- **React Router** - Page navigation

## Prerequisites

Before you start, you'll need:
1. A computer with internet access
2. A code editor (VS Code recommended - free download from code.visualstudio.com)
3. Node.js installed (download from nodejs.org - get version 18 or newer)

---

## Step 1: Export Your Code from Figma Make

### Option A: Download as ZIP (if available in Figma Make)
1. Look for an "Export" or "Download" button in Figma Make
2. Download the ZIP file
3. Extract it to a folder on your computer

### Option B: Copy Files Manually
If there's no export option, you'll need to recreate the project structure locally. Contact me and I can help you with this.

---

## Step 2: Set Up Locally

### 2.1 Open Terminal/Command Prompt
- **Windows**: Press `Win + R`, type `cmd`, press Enter
- **Mac**: Press `Cmd + Space`, type "Terminal", press Enter

### 2.2 Navigate to Your Project Folder
```bash
cd path/to/your/card-game-tracker
```

### 2.3 Install Dependencies
```bash
npm install
```
This downloads all the required packages (React, Tailwind, etc.)

### 2.4 Test Locally
```bash
npm run dev
```
This starts a development server. You should see something like:
```
Local: http://localhost:5173
```
Open that URL in your browser to see your app running!

Press `Ctrl + C` to stop the server when you're done testing.

---

## Step 3: Deploy to the Internet

Choose one of these FREE hosting options:

---

## Option A: Deploy to Vercel (Recommended - Easiest)

Vercel is the easiest and fastest way to deploy. It's free for personal projects.

### Step-by-Step:

1. **Create a Vercel Account**
   - Go to https://vercel.com
   - Click "Sign Up"
   - Use your GitHub, GitLab, or Bitbucket account (or email)

2. **Install Vercel CLI** (Command Line Interface)
   ```bash
   npm install -g vercel
   ```

3. **Deploy Your App**
   ```bash
   vercel
   ```
   
4. **Follow the Prompts**
   - Log in to Vercel (it will open a browser window)
   - Confirm the project settings (just press Enter for defaults)
   - Wait for deployment (usually takes 1-2 minutes)

5. **Get Your Live URL**
   - Vercel will give you a URL like: `https://card-game-tracker-abc123.vercel.app`
   - Your app is now LIVE on the internet! 🎉
   - Share this URL with anyone you want

### Update Your Deployed App Later:
```bash
vercel --prod
```
Run this command whenever you make changes and want to update the live site.

---

## Option B: Deploy to Netlify

Netlify is another great free option with drag-and-drop deployment.

### Step-by-Step:

1. **Build Your App**
   ```bash
   npm run build
   ```
   This creates a `dist` folder with your production-ready files.

2. **Create a Netlify Account**
   - Go to https://netlify.com
   - Click "Sign Up" (free)

3. **Deploy via Drag & Drop**
   - Log in to Netlify
   - Look for "Sites" in the dashboard
   - Drag your entire `dist` folder onto the upload area
   - Wait 30 seconds - your site is live!

4. **Get Your Live URL**
   - Netlify gives you a URL like: `https://card-game-tracker-abc123.netlify.app`
   - You can customize this URL in settings

### Update Your Deployed App Later:
1. Run `npm run build` again
2. Drag the new `dist` folder to Netlify
3. It will update your live site

---

## Option C: Deploy to GitHub Pages

Free hosting through GitHub. Requires a GitHub account.

### Step-by-Step:

1. **Create a GitHub Account**
   - Go to https://github.com
   - Sign up for free

2. **Install Git** (if not already installed)
   - Download from https://git-scm.com
   - Install with default settings

3. **Initialize Git in Your Project**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

4. **Create a New Repository on GitHub**
   - Go to https://github.com/new
   - Name it "card-game-tracker"
   - Don't initialize with README
   - Click "Create repository"

5. **Push Your Code to GitHub**
   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/card-game-tracker.git
   git branch -M main
   git push -u origin main
   ```
   (Replace YOUR-USERNAME with your actual GitHub username)

6. **Install GitHub Pages Deploy Tool**
   ```bash
   npm install --save-dev gh-pages
   ```

7. **Update package.json**
   Add these lines to your `package.json`:
   ```json
   {
     "homepage": "https://YOUR-USERNAME.github.io/card-game-tracker",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     }
   }
   ```
   (Replace YOUR-USERNAME with your GitHub username)

8. **Deploy**
   ```bash
   npm run deploy
   ```

9. **Enable GitHub Pages**
   - Go to your repository on GitHub
   - Click "Settings" → "Pages"
   - Under "Source", select "gh-pages" branch
   - Click "Save"

10. **Get Your Live URL**
    - Your site will be at: `https://YOUR-USERNAME.github.io/card-game-tracker`
    - May take 2-3 minutes to go live

### Update Your Deployed App Later:
```bash
npm run deploy
```

---

## Option D: Deploy to Your Own Web Server

If you have your own hosting (like shared hosting, VPS, etc.):

1. **Build Your App**
   ```bash
   npm run build
   ```

2. **Upload the `dist` Folder**
   - Use FTP/SFTP (FileZilla is a free tool)
   - Upload everything inside the `dist` folder to your web server's public directory (usually `public_html` or `www`)

3. **Configure Your Server**
   - Make sure your server redirects all routes to `index.html`
   - For Apache, you may need an `.htaccess` file:
   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
   </IfModule>
   ```

---

## Troubleshooting

### "npm: command not found"
- You need to install Node.js first: https://nodejs.org

### Build errors
- Make sure all files are in the correct folders
- Run `npm install` to ensure all dependencies are installed
- Check that you have the latest Node.js version

### Page not found (404) errors after deploying
- Your server needs to redirect all routes to `index.html`
- See the server configuration section above

### App works locally but not online
- Check browser console for errors (press F12)
- Make sure all file paths are relative (no `/Users/...` or `C:\...` paths)
- Ensure localStorage is enabled in browser

---

## Custom Domain (Optional)

After deploying to Vercel, Netlify, or GitHub Pages, you can add your own custom domain:

1. **Buy a Domain** (from Namecheap, GoDaddy, Google Domains, etc.)
2. **Add Domain in Your Hosting Platform**
   - Vercel: Settings → Domains → Add Domain
   - Netlify: Site Settings → Domain Management → Add Custom Domain
   - GitHub Pages: Repository Settings → Pages → Custom Domain
3. **Update DNS Records**
   - Your hosting platform will give you DNS settings to add
   - Log in to your domain registrar and update the DNS records
   - Wait 24-48 hours for DNS propagation

---

## Next Steps After Deployment

Your app is now live! Here's what you can do:

1. **Share the URL** with your card game group
2. **Bookmark it** on your phone/tablet for easy access during games
3. **Add to Home Screen** on mobile devices:
   - iOS: Safari → Share → Add to Home Screen
   - Android: Chrome → Menu → Add to Home Screen

4. **Make Updates**:
   - Edit your code locally
   - Test with `npm run dev`
   - Deploy updates using your chosen platform's deploy command

---

## Need Help?

If you run into issues:
1. Check the error message carefully
2. Google the exact error message
3. Check the documentation for your hosting platform
4. Ask for help in developer communities (Stack Overflow, Reddit's r/webdev)

---

## Summary of Commands

**Test Locally:**
```bash
npm install
npm run dev
```

**Deploy to Vercel:**
```bash
npm install -g vercel
vercel
```

**Deploy to Netlify:**
```bash
npm run build
# Then drag dist folder to Netlify
```

**Deploy to GitHub Pages:**
```bash
npm run deploy
```

**Your Own Server:**
```bash
npm run build
# Then upload dist folder via FTP
```

---

Good luck with your deployment! 🎮♠️♦️
