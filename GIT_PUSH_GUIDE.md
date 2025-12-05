# 📤 How to Push Your Code to GitHub

## Step-by-Step Guide

### ✅ Step 1: Check What Files Will Be Committed

```bash
# See what files are in your project
dir

# Check git status
git status
```

**Expected output:** Should show all your files except `.env`, `node_modules/`, etc.

---

### ✅ Step 2: Initialize Git (if not already done)

```bash
# Initialize git repository
git init

# Check if initialized
git status
```

---

### ✅ Step 3: Add All Files to Staging

```bash
# Add all files (respects .gitignore)
git add .

# Check what was added
git status
```

**⚠️ IMPORTANT:** Make sure `.env` is NOT in the list!

---

### ✅ Step 4: Commit Your Changes

```bash
# Commit with a message
git commit -m "feat: complete backend authentication system with Email, Google, and Facebook OAuth"
```

---

### ✅ Step 5: Create GitHub Repository

1. Go to https://github.com
2. Click "+" icon → "New repository"
3. Fill in:
   - **Repository name:** `mern-auth-system` (or your choice)
   - **Description:** "Complete MERN authentication with Email OTP, Google & Facebook OAuth"
   - **Visibility:** Private (recommended) or Public
   - **DO NOT** initialize with README (we already have one)
4. Click "Create repository"

---

### ✅ Step 6: Connect Local Repo to GitHub

GitHub will show you commands. Use these:

```bash
# Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Verify remote was added
git remote -v
```

**Replace:**
- `YOUR_USERNAME` with your GitHub username
- `YOUR_REPO_NAME` with your repository name

---

### ✅ Step 7: Push to GitHub

```bash
# Push to main branch
git push -u origin main
```

**If you get an error about "master" vs "main":**
```bash
# Rename branch to main
git branch -M main

# Then push
git push -u origin main
```

---

### ✅ Step 8: Verify on GitHub

1. Go to your GitHub repository URL
2. Refresh the page
3. You should see all your files!

---

## 🔒 Security Checklist

Before pushing, verify these files are NOT visible:

- ❌ `.env` (contains secrets)
- ❌ `node_modules/` (too large)
- ❌ `dist/` or `build/` (generated files)

**To check:**
```bash
# Search for .env in git
git ls-files | grep .env
```

**Should return nothing!** If it shows `.env`, run:
```bash
git rm --cached .env
git commit -m "remove .env from git"
```

---

## 📝 Common Git Commands

### Check Status
```bash
git status
```

### Add Specific Files
```bash
git add server/src/file.ts
```

### Commit Changes
```bash
git commit -m "your message here"
```

### Push Changes
```bash
git push
```

### Pull Latest Changes
```bash
git pull
```

### View Commit History
```bash
git log --oneline
```

### Create New Branch
```bash
git checkout -b feature-name
```

### Switch Branch
```bash
git checkout main
```

---

## 🎯 Commit Message Best Practices

Use this format:
```
type: description

Examples:
feat: add Facebook OAuth authentication
fix: resolve OTP expiry bug
docs: update API documentation
refactor: improve auth service structure
test: add unit tests for password service
```

**Types:**
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `refactor` - Code refactoring
- `test` - Adding tests
- `chore` - Maintenance

---

## 🚨 Troubleshooting

### Problem: "Permission denied"
**Solution:** Set up SSH key or use HTTPS with token

### Problem: ".env file is in git"
**Solution:**
```bash
git rm --cached .env
git commit -m "remove .env"
git push
```

### Problem: "Large files error"
**Solution:** Make sure `node_modules/` is in `.gitignore`

### Problem: "Merge conflict"
**Solution:**
```bash
git pull
# Resolve conflicts in files
git add .
git commit -m "resolve conflicts"
git push
```

---

## ✅ After Pushing

Your code is now on GitHub! You can:

1. **Share the repository** with team members
2. **Clone it** on other machines:
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   ```
3. **Use it as template** for other projects
4. **Set up CI/CD** for automatic deployment

---

## 🎉 Next Steps

After pushing to GitHub:

1. ✅ Add repository description
2. ✅ Add topics/tags (mern, authentication, oauth, typescript)
3. ✅ Create branches for development
4. ✅ Set up branch protection rules
5. ✅ Add collaborators if needed

---

**Your code is now safely backed up on GitHub!** 🎊
