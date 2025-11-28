import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import db from '../../../lib/mongodb'
import User from '../../../models/User'
import { signUserJwt, setAuthCookie } from '../../../lib/server-auth'

const JWT_SECRET = process.env.JWT_SECRET

export async function POST(request: Request) {
  await db
  const { email, password } = await request.json()
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password required' }, { status: 400 })
  }
  let user = await User.findOne({ email })
  if (!user) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  }
  
  // Patch missing fields for old users using updateOne
  let update: any = {};
  if (typeof user.freeDownloads !== 'number') {
    update.freeDownloads = 0;
  }
  if (typeof user.referralCount !== 'number') {
    update.referralCount = 0;
  }
  if (Object.keys(update).length > 0) {
    console.log('[LOGIN] Patching user', user._id, 'with', update);
    await User.updateOne({ _id: user._id }, { $set: update }, { strict: false });
    user = await User.findById(user._id); // reload user
    console.log('[LOGIN] User after patch:', user);
  }
  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  }
  if (!JWT_SECRET) {
    return NextResponse.json({ error: 'JWT secret not configured' }, { status: 500 })
  }
  const token = signUserJwt(user._id.toString())
  const res = NextResponse.json({ success: true })
  setAuthCookie(token)
  return res
}

// Deprecated: use app/api/auth/login/route.ts
export { }
