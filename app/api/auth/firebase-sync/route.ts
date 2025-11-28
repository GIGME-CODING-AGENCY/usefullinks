import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import admin from 'firebase-admin'
import User from '@/models/User'
import { getCleanErrorMessage } from '@/lib/firebase-error-utils'

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  const privateKey = process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n');
  
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID!,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
      privateKey,
    }),
    projectId: process.env.FIREBASE_PROJECT_ID
  })
}

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error("MONGODB_URI environment variable is not set");
}

async function connectToDatabase() {
  if (mongoose.connections[0].readyState) {
    return mongoose.connections[0];
  }
  
  return mongoose.connect(MONGODB_URI!);
}

export async function POST(request: NextRequest) {
  try {
    const { idToken, authMethod } = await request.json()

    if (!idToken) {
      return NextResponse.json({ error: 'No ID token provided' }, { status: 400 })
    }

    if (typeof idToken !== 'string' || idToken.trim() === '') {
      return NextResponse.json({ error: 'Invalid ID token format' }, { status: 400 })
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken.trim())
    const { uid, email, name, picture, email_verified } = decodedToken

    if (!email) {
      return NextResponse.json({ error: 'No email found in token' }, { status: 400 })
    }

    if (!email_verified && authMethod === 'email-password') {
      return NextResponse.json({
        error: 'Email not verified',
        message: 'Please verify your email address before signing in.'
      }, { status: 403 })
    }

    await connectToDatabase()

    let existingUser = await User.findOne({
      $or: [
        { firebaseUid: uid },
        { email: email }
      ]
    })

    let user: any
    let isNewUser = false

    if (existingUser) {
      const updateData: any = {
        firebaseUid: uid,
        emailVerified: email_verified || false,
        lastLoginAt: new Date(),
        authMethod: authMethod || 'email'
      }

      if (name && (!existingUser.name || existingUser.name !== name)) {
        updateData.name = name
      }
      
      if (picture && (!existingUser.avatar || existingUser.avatar !== picture)) {
        updateData.avatar = picture
      }

      user = await User.findByIdAndUpdate(
        existingUser._id,
        { $set: updateData },
        { new: true }
      )
    } else {
      isNewUser = true
      
      const newUserData: any = {
        firebaseUid: uid,
        email: email,
        name: name || email.split('@')[0],
        avatar: picture || null,
        emailVerified: email_verified || false,
        freeDownloads: 0,
        isAdmin: false,
        authMethod: authMethod || 'email'
      }

      user = await User.create(newUserData)

      const userReferralCode = `REF${user._id.toString().slice(-6).toUpperCase()}`
      user.referralCode = userReferralCode
      await user.save()
    }

    if (!user.referralCode) {
      const userReferralCode = `REF${user._id.toString().slice(-6).toUpperCase()}`
      user.referralCode = userReferralCode
      await user.save()
    }

    const shouldCreateSession = email_verified || authMethod !== 'email-password'
    
    const sessionToken = Buffer.from(JSON.stringify({
      userId: user._id.toString(),
      email: user.email,
      firebaseUid: uid,
      exp: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
    })).toString('base64')

    const response = NextResponse.json({
      success: true, 
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        freeDownloads: user.freeDownloads,
        isAdmin: user.isAdmin,
        emailVerified: user.emailVerified,
        referralCode: user.referralCode
      },
      isNewUser,
      needsEmailVerification: !email_verified && authMethod === 'email-password'
    })

    if (shouldCreateSession) {
      response.cookies.set('session', sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 // 7 days
      })
    }

    return response

  } catch (error: any) {
    console.error('Firebase sync error:', error)
    
    if (error.code === 'auth/id-token-expired') {
      return NextResponse.json({ error: 'Token expired' }, { status: 401 })
    }
    
    if (error.code === 'auth/argument-error') {
      return NextResponse.json({ error: 'Invalid token' }, { status: 400 })
    }

    return NextResponse.json({
      error: 'Authentication failed',
      details: getCleanErrorMessage(error)
    }, { status: 500 })
  }
}
