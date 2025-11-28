import { NextRequest, NextResponse } from 'next/server'
import admin from 'firebase-admin'
import { getCleanErrorMessage } from '@/lib/firebase-error-utils'

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  const serviceAccount = require('../../../../usefullinksbygigme-firebase-adminsdk-fbsvc-b27d71ed9c.json')
  
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  })
}

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ 
        error: 'Email address is required' 
      }, { status: 400 })
    }

    // Check if user exists first
    let user;
    try {
      user = await admin.auth().getUserByEmail(email);
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        return NextResponse.json({ 
          error: 'No account found with this email address. Please sign up first.' 
        }, { status: 404 })
      }
      throw error;
    }

    // Check if user is already verified
    if (user.emailVerified) {
      return NextResponse.json({ 
        error: 'This email address is already verified. You can sign in now.' 
      }, { status: 400 })
    }

    // Create a custom token for the user to temporarily authenticate on client side
    const customToken = await admin.auth().createCustomToken(user.uid);

    return NextResponse.json({ 
      success: true,
      customToken: customToken,
      message: 'Ready to send verification email'
    })

  } catch (error: any) {
    console.error('Resend verification error:', error)
    
    if (error.code === 'auth/user-not-found') {
      return NextResponse.json({ 
        error: 'No account found with this email address.' 
      }, { status: 404 })
    }
    
    if (error.code === 'auth/invalid-email') {
      return NextResponse.json({ 
        error: 'Please enter a valid email address.' 
      }, { status: 400 })
    }

    if (error.code === 'auth/too-many-requests') {
      return NextResponse.json({ 
        error: 'Too many verification emails sent. Please wait a moment before requesting another.' 
      }, { status: 429 })
    }

    return NextResponse.json({ 
      error: 'Failed to send verification email',
      details: getCleanErrorMessage(error)
    }, { status: 500 })
  }
}
