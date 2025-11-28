export const runtime = 'nodejs';

import { NextResponse } from 'next/server';

export async function POST() {
  console.log('[CLEAR-AUTH] Clearing all authentication cookies');
  
  // Create response
  const res = NextResponse.json({ 
    success: true, 
    message: 'All authentication cookies cleared' 
  });
  
  // Clear all possible auth cookies
  const cookiesToClear = ['token', 'session', 'auth-token', 'jwt-token'];
  
  cookiesToClear.forEach(cookieName => {
    res.cookies.set(cookieName, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/'
    });
    
    // Also try without httpOnly for client-side cookies
    res.cookies.set(cookieName, '', {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/'
    });
  });
  
  console.log('[CLEAR-AUTH] All cookies cleared successfully');
  
  return res;
}

export async function GET() {
  // For convenience, also allow GET requests
  return POST();
}
