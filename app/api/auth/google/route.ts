export const runtime = 'nodejs'

import { NextResponse } from 'next/server'
import db from '../../../../lib/mongodb'
import User from '../../../../models/User'
import { signUserJwt, setAuthCookie } from '../../../../lib/server-auth'
import { getCleanErrorMessage } from '@/lib/firebase-error-utils'

// This route expects an ID token from Firebase Client SDK signInWithPopup
// It verifies the token using Firebase Admin and creates/updates the user in MongoDB

import admin from 'firebase-admin'
import { HttpsProxyAgent } from 'https-proxy-agent'

function getFirebasePrivateKey() {
  let key = process.env.FIREBASE_PRIVATE_KEY
  const keyB64 = process.env.FIREBASE_PRIVATE_KEY_BASE64
  if (!key && keyB64) {
    try { key = Buffer.from(keyB64, 'base64').toString('utf8') } catch {}
  }
  if (key) {
    key = key.replace(/\\n/g, '\n').trim()
    if (key.startsWith('"') && key.endsWith('"')) key = key.slice(1, -1)
  }
  return key
}

function initFirebaseAdmin() {
  if (admin.apps.length) return
  const projectId = process.env.FIREBASE_PROJECT_ID
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
  const privateKey = getFirebasePrivateKey()
  if (!projectId || !clientEmail || !privateKey) throw new Error('Firebase Admin env not configured')

  const proxy = process.env.HTTPS_PROXY || process.env.HTTP_PROXY
  const httpAgent = proxy ? new HttpsProxyAgent(proxy) : undefined

  admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
    httpAgent,
  })
}

export async function POST(request: Request) {
  try {
    initFirebaseAdmin()
    const { idToken, referralCode } = await request.json() as { idToken?: string, referralCode?: string }
    if (!idToken) return NextResponse.json({ error: 'Missing idToken' }, { status: 400 })

    const decoded = await admin.auth().verifyIdToken(idToken)
    const { uid, email, name, picture } = decoded

    await db
    let user = await User.findOne({ email })
    const isNewUser = !user
    if (!user) {
      user = await User.create({
        email,
        provider: 'google',
        googleId: uid,
        name,
        avatar: picture,
      })
      // Apply referral bonus for Google signups as well
      if (referralCode) {
        try {
          const referrer = await User.findById(referralCode)
          if (referrer) {
            referrer.freeDownloads = (typeof referrer.freeDownloads === 'number' ? referrer.freeDownloads : 15) + 1
            referrer.referralCount = (typeof referrer.referralCount === 'number' ? referrer.referralCount : 0) + 1
            await referrer.save()
            // Give the new user +1 too
            user.freeDownloads = (typeof user.freeDownloads === 'number' ? user.freeDownloads : 15) + 1
            await user.save()
          }
        } catch {}
      }
    } else {
      // keep provider/googleId in sync
      const update: any = {}
      if (!user.provider) update.provider = 'google'
      if (!user.googleId) update.googleId = uid
      if (!user.name && name) update.name = name
      if (!user.avatar && picture) update.avatar = picture
      if (Object.keys(update).length) await User.updateOne({ _id: user._id }, { $set: update })
    }

    const token = signUserJwt(user._id.toString())
    setAuthCookie(token)

    return NextResponse.json({ success: true, isNewUser })
  } catch (e: any) {
    console.error('[GOOGLE AUTH ERROR] (Google wont let us access thier sever donate to help us upgrade to a better vps) ', e)
    return NextResponse.json({ error: 'Google auth failed', details: getCleanErrorMessage(e) }, { status: 500 })
  }
}
