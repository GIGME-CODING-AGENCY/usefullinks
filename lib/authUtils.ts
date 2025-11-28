import { NextRequest } from 'next/server'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import User from '@/models/User'

const JWT_SECRET = process.env.JWT_SECRET
const MONGODB_URI = process.env.MONGODB_URI;

export async function connectToDatabase() {
  if (mongoose.connections[0].readyState) {
    return mongoose.connections[0];
  }
  
  return mongoose.connect(MONGODB_URI!);
}

// Unified function to get user from any auth method
export async function getUserFromAuth(request: NextRequest) {
  try {
    await connectToDatabase();
    
    // Try session token first (from Firebase sync)
    const sessionToken = request.cookies.get('session')?.value;
    if (sessionToken) {
      try {
        const sessionData = JSON.parse(Buffer.from(sessionToken, 'base64').toString());
        if (sessionData.exp && Date.now() < sessionData.exp) {
          return await User.findById(sessionData.userId);
        }
      } catch (e) {
        // Fall through to JWT
      }
    }

    // Try JWT token
    const jwtToken = request.cookies.get('token')?.value;
    if (jwtToken && JWT_SECRET) {
      try {
        const decoded = jwt.verify(jwtToken, JWT_SECRET) as any;
        const userId = decoded.userId || decoded.id;
        if (userId) {
          return await User.findById(userId);
        }
      } catch (e) {
        // Invalid JWT
      }
    }

    return null;
  } catch (error) {
    console.error('Error in getUserFromAuth:', error);
    return null;
  }
}

// Legacy function for compatibility
export function getUserFromCookie(request: Request): string | null {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) return null;
  
  const match = cookieHeader.match(/(?:^|; )token=([^;]+)/);
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!match || !JWT_SECRET) return null;
  
  try {
    const decoded = jwt.verify(match[1], JWT_SECRET) as any;
    return decoded.userId || decoded.id;
  } catch {
    return null;
  }
}
