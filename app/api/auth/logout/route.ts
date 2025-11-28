export const runtime = 'nodejs';

import { NextResponse } from 'next/server';

export async function POST() {
  // Remove both token and session cookies
  const res = NextResponse.json({ success: true });
  
  // Clear both cookie types
  res.cookies.set('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/'
  });
  
  res.cookies.set('session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/'
  });
  
  return res;
}
