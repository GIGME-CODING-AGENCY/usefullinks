import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { ObjectId } from 'mongodb'

export async function getUserFromCookie(request?: Request): Promise<string | null> {
  // Try to get session token first (from Firebase sync)
  const rc = await cookies()
  const sessionToken = rc.get('session')?.value;
  const jwtToken = rc.get('token')?.value;

  if (sessionToken) {
    try {
      const sessionData = JSON.parse(Buffer.from(sessionToken, 'base64').toString());
      
      // Check if session is expired
      if (sessionData.exp && Date.now() > sessionData.exp) {
      return null;
      }
      
      return sessionData.userId;
    } catch (error) {
      // Fall through to JWT token
    }
  }

  // Fall back to JWT token
  if (jwtToken) {
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) return null;
    try {
      const decoded = jwt.verify(jwtToken, JWT_SECRET) as any;
      return decoded.userId || decoded.id;
    } catch {
      return null;
    }
  }

  return null;
}

export interface ServerSession {
  userId: string;
}

export async function getServerSession(): Promise<ServerSession | null> {
  const userId = await getUserFromCookie();
  if (!userId) return null;
  return { userId };
}

export function toObjectId(id: string): ObjectId {
  return new ObjectId(id);
}

export function signUserJwt(userId: string) {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT secret not configured')
  return jwt.sign({ userId }, secret, { expiresIn: '7d' })
}

import User from '@/models/User';

export async function getSession() {
  const userId = await getUserFromCookie();
  if (!userId) {
    return null;
  }

  const user = await User.findById(userId).select('name email').lean();
  if (!user) {
    return null;
  }

  const u: any = user;
  return {
    user: {
      id: u._id?.toString(),
      name: u.name,
      email: u.email,
    },
  };
}

export async function setAuthCookie(token: string) {
  const rc = await cookies()
  rc.set({
    name: 'token',
    value: token,
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === 'production',
  })
}
