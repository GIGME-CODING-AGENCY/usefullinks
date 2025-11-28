export const runtime = 'nodejs'

import { NextResponse } from 'next/server';
import db from '../../../../lib/mongodb';
import User from '../../../../models/User';
import bcrypt from 'bcryptjs';
import { signUserJwt, setAuthCookie } from '../../../../lib/server-auth';

export async function POST(request: Request) {
  await db;
  const { email, password } = await request.json();
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
  }
  const existing = await User.findOne({ email });
  if (existing) {
    return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
  }
  
  const hashed = await bcrypt.hash(password, 10);
  let user = await User.create({ 
    email, 
    password: hashed,
    freeDownloads: 0
  });
  
  // Patch missing fields for extra safety
  let update: any = {};
  if (typeof user.referralCount !== 'number') {
    update.referralCount = 0;
  }
  if (Object.keys(update).length > 0) {
    await User.updateOne({ _id: user._id }, { $set: update }, { strict: false });
    user = await User.findById(user._id);
  }

  // Sign a JWT and set auth cookie so new users are immediately authenticated
  try {
    const token = signUserJwt(user._id.toString())
    await setAuthCookie(token)
  } catch (e) {
    console.error('[SIGNUP] Failed to set auth cookie', e)
  }

  return NextResponse.json({ success: true, user: { email: user.email, id: user._id } });
}

