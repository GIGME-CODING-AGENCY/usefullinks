export const runtime = 'nodejs'

import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import db from '../../../lib/mongodb'
import Banner from '../../../models/Banner'
import User from '../../../models/User'
import jwt from 'jsonwebtoken'

async function getUserIdFromRequest(): Promise<string | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('session')?.value;
  const jwtToken = cookieStore.get('token')?.value;

  if (sessionToken) {
    try {
      const sessionData = JSON.parse(Buffer.from(sessionToken, 'base64').toString());
      if (sessionData.exp && Date.now() > sessionData.exp) {
        return null;
      }
      return sessionData.userId;
    } catch (error) {
      // Fall through to JWT token
    }
  }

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

export async function GET(request: Request) {
  await db
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId')

  if (!userId) {
    return NextResponse.json({ error: 'Missing userId' }, { status: 400 })
  }

  const banner = await Banner.findOne({ userId }).lean()
  return NextResponse.json({ banner })
}

export async function POST(request: Request) {
  try {
    const userId = await getUserIdFromRequest()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    await db

    const body = await request.json()
    
    let banner = await Banner.findOne({ userId })

    if (banner) {
      // Update existing banner
      banner = await Banner.findByIdAndUpdate(banner._id, { ...body, userId }, { new: true })
    } else {
      // Create new banner
      banner = await Banner.create({ ...body, userId })
    }

    return NextResponse.json({ banner })
  } catch (e: any) {
    return NextResponse.json({ error: 'Failed to create or update banner', details: String(e?.message || e) }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const userId = await getUserIdFromRequest()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    await db

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    const banner = await Banner.findById(id)
    if (!banner) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (banner.userId.toString() !== userId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await Banner.findByIdAndDelete(id)
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: 'Failed to delete', details: String(e?.message || e) }, { status: 500 })
  }
}
