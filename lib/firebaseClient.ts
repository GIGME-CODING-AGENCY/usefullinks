import { initializeApp, getApps } from 'firebase/app'
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  sendPasswordResetEmail,
  updateProfile,
  User
} from 'firebase/auth'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
}

export function getFirebaseAuth() {
  if (!getApps().length) initializeApp(firebaseConfig)
  return getAuth()
}

export const googleProvider = new GoogleAuthProvider()

// Google Sign In
export async function signInWithGooglePopup() {
  const auth = getFirebaseAuth()
  const result = await signInWithPopup(auth, googleProvider)
  const idToken = await result.user.getIdToken()
  return idToken
}

// Email/Password Authentication
export async function createUserWithEmail(email: string, password: string, displayName?: string) {
  const auth = getFirebaseAuth()
  const userCredential = await createUserWithEmailAndPassword(auth, email, password)
  
  // Update display name if provided
  if (displayName) {
    await updateProfile(userCredential.user, { displayName })
  }
  
  // Send email verification
  await sendEmailVerification(userCredential.user)
  
  const idToken = await userCredential.user.getIdToken()
  return {
    user: userCredential.user,
    idToken
  }
}

export async function signInWithEmail(email: string, password: string) {
  const auth = getFirebaseAuth()
  const userCredential = await signInWithEmailAndPassword(auth, email, password)
  const idToken = await userCredential.user.getIdToken()
  return {
    user: userCredential.user,
    idToken
  }
}

// Email Verification
export async function sendVerificationEmail(user?: User) {
  const auth = getFirebaseAuth()
  const currentUser = user || auth.currentUser
  if (!currentUser) throw new Error('No user logged in')
  
  await sendEmailVerification(currentUser)
}

// Passwordless Sign In (Email Link)
export async function sendSignInLink(email: string) {
  const auth = getFirebaseAuth()
  
  const actionCodeSettings = {
    // URL you want to redirect back to after the email link is clicked
    url: `${window.location.origin}/auth/verify-email?email=${encodeURIComponent(email)}`,
    handleCodeInApp: true,
    // iOS and Android app package names (if you have mobile apps)
    iOS: {
      bundleId: 'com.usefullinksbygigme.ios'
    },
    android: {
      packageName: 'com.usefullinksbygigme.android',
      installApp: false,
      minimumVersion: '12'
    },
    // Dynamic link domain (if using Firebase Dynamic Links)
    dynamicLinkDomain: 'usefullinksbygigme.page.link'
  }
  
  await sendSignInLinkToEmail(auth, email, actionCodeSettings)
  
  // Store email in localStorage for completing sign in
  localStorage.setItem('emailForSignIn', email)
}

export async function completeSignInWithEmailLink(email?: string) {
  const auth = getFirebaseAuth()
  const url = window.location.href
  
  if (!isSignInWithEmailLink(auth, url)) {
    throw new Error('Invalid email link')
  }
  
  // Get email from parameter or localStorage
  const signInEmail = email || localStorage.getItem('emailForSignIn')
  if (!signInEmail) {
    throw new Error('Email not found')
  }
  
  const userCredential = await signInWithEmailLink(auth, signInEmail, url)
  
  // Clear email from localStorage
  localStorage.removeItem('emailForSignIn')
  
  const idToken = await userCredential.user.getIdToken()
  return {
    user: userCredential.user,
    idToken
  }
}

// Password Reset
export async function sendPasswordReset(email: string) {
  const auth = getFirebaseAuth()
  await sendPasswordResetEmail(auth, email)
}

// Check if URL is an email link
export function isEmailLink(url: string) {
  const auth = getFirebaseAuth()
  return isSignInWithEmailLink(auth, url)
}

// Get current user ID token
export async function getCurrentUserToken() {
  const auth = getFirebaseAuth()
  const user = auth.currentUser
  if (!user) throw new Error('No user logged in')
  return await user.getIdToken()
}
