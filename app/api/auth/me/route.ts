export const runtime = 'nodejs'

import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import User from '@/models/User'

const JWT_SECRET = process.env.JWT_SECRET
const MONGODB_URI = process.env.MONGODB_URI;

// MongoDB connection
async function connectToDatabase() {
  if (mongoose.connections[0].readyState) {
    return mongoose.connections[0];
  }
  
  return mongoose.connect(MONGODB_URI!);
}

export async function GET() {
  console.log('[ME] /api/auth/me route HIT');
  
  // Try to get session token first (from Firebase sync)
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('session')?.value;
  const jwtToken = cookieStore.get('token')?.value;
  
  console.log('[ME] All cookies:', cookieStore.getAll().map(c => ({ name: c.name, hasValue: !!c.value })));
  console.log('[ME] Session token from cookie:', sessionToken ? 'EXISTS' : 'NOT_FOUND');
  console.log('[ME] JWT token from cookie:', jwtToken ? 'EXISTS' : 'NOT_FOUND');

  if (!sessionToken && !jwtToken) {
    console.log('[ME] No authentication tokens found in cookies');
    return NextResponse.json({ user: null });
  }

  try {
    await connectToDatabase();

    let userId;
    let email;

    // Try session token first (Firebase sync format)
    if (sessionToken) {
      try {
        const sessionData = JSON.parse(Buffer.from(sessionToken, 'base64').toString());
        console.log('[ME] Decoded session:', sessionData);
        
        // Check if session is expired
        if (sessionData.exp && Date.now() > sessionData.exp) {
          console.log('[ME] Session expired');
          return NextResponse.json({ user: null });
        }
        
        userId = sessionData.userId;
        email = sessionData.email;
      } catch (e) {
        console.log('[ME] Session decode error:', e);
        // Fall back to JWT if session decode fails
      }
    }

    // Fall back to JWT token
    if (!userId && jwtToken && JWT_SECRET) {
      try {
        const decoded = jwt.verify(jwtToken, JWT_SECRET) as any;
        console.log('[ME] Decoded JWT:', decoded);
        userId = decoded.userId || decoded.id;
        email = decoded.email;
      } catch (e) {
        console.log('[ME] JWT verify error:', e);
        
        // If JWT signature is invalid, clear the bad cookie
        if (e instanceof Error && e.message.includes('invalid signature')) {
          console.log('[ME] Clearing invalid JWT token');
          // We'll let the client handle clearing cookies by returning null
        }
        return NextResponse.json({ user: null });
      }
    }

    if (!userId) {
      return NextResponse.json({ user: null });
    }

    const user = await User.findById(userId);
    console.log('[ME] User from DB:', user);
    
    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        email: user.email,
        id: user._id,
        freeDownloads: user.freeDownloads,
        referralCount: user.referralCount,
        name: user.name,
        avatar: user.avatar,
        isAdmin: !!(user as any).isAdmin,
        emailVerified: user.emailVerified,
        referralCode: user.referralCode
      }
    });
  } catch (e) {
    console.log('[ME] Database error:', e);
    return NextResponse.json({ user: null });
  }
}
