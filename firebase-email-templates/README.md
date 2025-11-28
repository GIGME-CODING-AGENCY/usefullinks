# Firebase Email Templates

This folder contains custom HTML email templates for Firebase Authentication emails.

## How to Apply These Templates

### 1. Access Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `videodownloaderapp-3d260`
3. Navigate to **Authentication** → **Templates**

### 2. Update Email Templates

For each template type, follow these steps:

#### Email Link Sign-in (Passwordless)
1. Click on **Email link sign-in**
2. **Subject**: `🔐 Sign in to Video Downloader App`
3. **Email body**: Copy and paste the content from `passwordless-signin-template.html`
4. Firebase will automatically replace `%EMAIL%` and `%LINK%` with actual values
5. Click **Save**

#### Email Address Verification
1. Click on **Email address verification**
2. **Subject**: `✅ Verify your email - Video Downloader App`
3. **Email body**: Copy and paste the content from `email-verification-template.html`
4. Firebase will automatically replace `%LINK%` with the verification link
5. Click **Save**

#### Password Reset
1. Click on **Password reset**
2. **Subject**: `🔄 Reset your password - Video Downloader App`
3. **Email body**: Copy and paste the content from `password-reset-template.html`
4. Firebase will automatically replace `%EMAIL%` and `%LINK%` with actual values
5. Click **Save**

### 3. Test the Templates

After applying the templates:
1. Test passwordless sign-in from your app
2. Test email verification during signup
3. Test password reset functionality

### 4. Template Features

All templates include:
- ✅ Professional branding with Video Downloader App name
- 🎨 Modern, responsive design
- 🔒 Security notes and best practices
- 📱 Mobile-friendly layout
- 🎯 Clear call-to-action buttons
- 🛡️ Security warnings for unauthorized requests

### 5. Customization Variables

Firebase automatically replaces these variables:
- `%EMAIL%` - User's email address
- `%LINK%` - The action link (sign-in, verification, or reset)
- User display name and other profile data

### 6. Email Sender Configuration

To further customize the email sender:
1. In Firebase Console → Authentication → Templates
2. Scroll to **Sender name and email**
3. Update:
   - **Sender name**: `Video Downloader App`
   - **Reply-to email**: `support@videodownloaderapp.com` (if you have a custom domain)

## Notes

- These templates use inline CSS for maximum email client compatibility
- The design matches your app's dark theme with professional gradients
- All links are styled as prominent buttons for better user experience
- Security notes are included to build user trust
- Templates include fallback text links if buttons don't work

## Testing

After applying templates, your passwordless sign-in emails will look professional with:
- Video Downloader App branding instead of "project-812376897865"
- Custom styling and layout
- Clear instructions and security notes
- Professional call-to-action buttons
