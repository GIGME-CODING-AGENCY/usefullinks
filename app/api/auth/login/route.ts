export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import db from '../../../../lib/mongodb';
import User from '../../../../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET;

export async function POST(request: Request) {
  await db;
  const { email, password } = await request.json();
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
  }
  const user = await User.findOne({ email });
  console.log('[LOGIN] User lookup:', user);
  if (!user) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }
  const valid = await bcrypt.compare(password, user.password);
  console.log('[LOGIN] Password valid:', valid);
  if (!valid) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }
  if (!JWT_SECRET) {
    return NextResponse.json({ error: 'JWT secret not configured' }, { status: 500 });
  }
  const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
  console.log('[LOGIN] JWT token:', token);
  (await cookies()).set({
    name: 'token',
    value: token,
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  return NextResponse.json({ success: true, user: { email: user.email } });
}
