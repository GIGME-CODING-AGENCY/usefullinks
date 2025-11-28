# Deployment Guide - UsefulLinks

## 🚀 Deploy to Vercel

### Prerequisites
- GitHub account
- Vercel account (sign up at vercel.com)
- MongoDB Atlas database
- Firebase project

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### Step 2: Import to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository
4. Select "UsefulLinks" project

### Step 3: Configure Environment Variables
Add these in Vercel Dashboard → Settings → Environment Variables:

```env
# Database
MONGODB_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret_key

# Firebase Client (Public)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Firebase Admin (Server)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_service_account_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY\n-----END PRIVATE KEY-----\n"

# Cloudinary (Optional)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Site URL
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app

# Telegram (Optional)
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
NEXT_PUBLIC_DONATE_URL=your_telegram_link

# Admin
ADMIN_SECRET=your_admin_secret
```

### Step 4: Deploy
1. Click "Deploy"
2. Wait for build to complete
3. Visit your live site!

## 📱 PWA Features
The app is now a Progressive Web App with:
- ✅ Offline support
- ✅ Install to home screen
- ✅ App-like experience
- ✅ Fast loading with caching

## 🔧 Post-Deployment

### Update Firebase Authorized Domains
1. Go to Firebase Console → Authentication → Settings
2. Add your Vercel domain to authorized domains:
   - `your-app.vercel.app`
   - `your-custom-domain.com` (if using custom domain)

### Update MongoDB Network Access
1. Go to MongoDB Atlas → Network Access
2. Add `0.0.0.0/0` to allow Vercel's dynamic IPs
   - Or use MongoDB's Vercel integration

### Custom Domain (Optional)
1. Go to Vercel Dashboard → Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update `NEXT_PUBLIC_SITE_URL` environment variable

## 🎯 Icons for PWA
You need to create app icons:
- `public/icon-192.png` (192x192px)
- `public/icon-512.png` (512x512px)

Use a tool like [favicon.io](https://favicon.io) to generate icons from your logo.

## 🔍 Verify Deployment
- [ ] Site loads correctly
- [ ] Authentication works
- [ ] Database connections work
- [ ] PWA installs on mobile
- [ ] All environment variables set
- [ ] Firebase domains authorized

## 📊 Monitor
- Check Vercel Analytics
- Monitor error logs in Vercel Dashboard
- Set up alerts for downtime

## 🆘 Troubleshooting

### Build Fails
- Check build logs in Vercel
- Verify all dependencies in package.json
- Ensure Node version compatibility

### Database Connection Issues
- Verify MongoDB URI is correct
- Check MongoDB Network Access settings
- Ensure IP whitelist includes Vercel

### Authentication Issues
- Verify Firebase domains are authorized
- Check Firebase credentials in env vars
- Ensure NEXT_PUBLIC_SITE_URL is correct

---

**Ready to deploy!** 🎉
