export const runtime = 'nodejs'

import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import db from '../../../lib/mongodb'
import UsefulItem from '../../../models/UsefulItem'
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
  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') || '1', 10)
  const limit = parseInt(searchParams.get('limit') || '10', 10)
  const skip = (page - 1) * limit
  const userId = searchParams.get('userId')

  await db
  
  const query = userId ? { userId } : {};

  const items = await UsefulItem.find(query)
    .populate('userId', 'name email avatar')
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean()
  const total = await UsefulItem.countDocuments(query)

  const itemsWithCounts = items.map(item => ({
    ...item,
    likes: item.likes ? item.likes.length : 0,
    comments: item.comments ? item.comments.length : 0,
  }))
  
  return NextResponse.json({ 
    items: itemsWithCounts,
    hasNextPage: (skip + items.length) < total,
  })
}

async function generateLinkPreview(url: string): Promise<string | null> {
  try {
    // You would implement link preview generation here
    // For now, we'll return a placeholder
    return `https://api.microlink.io?url=${encodeURIComponent(url)}&screenshot=true&meta=false&embed=screenshot.url`;
  } catch (error) {
    console.error('Error generating thumbnail:', error);
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getUserIdFromRequest();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await db;

    const body = await request.json() as {
      title: string;
      url: string;
      category: string;
      description: string;
      additionalLinks?: { title: string; url: string; description?: string; }[];
    };

    const { title, url, category, description, additionalLinks = [] } = body;

    if (!title || !url || !category) {
      return NextResponse.json({
        error: 'Missing required fields',
        details: { title: !title, url: !url, category: !category }
      }, { status: 400 });
    }

    const thumbnail = await generateLinkPreview(url);
    const processedAdditionalLinks = await Promise.all(
      additionalLinks.map(async (link) => ({
        title: link.title,
        url: link.url,
        description: link.description || '',
        thumbnail: await generateLinkPreview(link.url)
      }))
    );

    const item = await UsefulItem.create({
      title,
      url,
      category,
      description,
      thumbnail,
      userId,
      additionalLinks: processedAdditionalLinks
    });

    return NextResponse.json({ item });
  } catch (e: any) {
    return NextResponse.json({ error: 'Failed to create', details: String(e?.message || e) }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const userId = await getUserIdFromRequest()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    await db

    const body = await request.json() as { id?: string, title?: string, url?: string, category?: string, description?: string }
    const { id, ...update } = body
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    const item = await UsefulItem.findById(id)
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    if (item.userId.toString() !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const updatedItem = await UsefulItem.findByIdAndUpdate(id, update, { new: true })
    return NextResponse.json({ item: updatedItem })
  } catch (e: any) {
    return NextResponse.json({ error: 'Failed to update', details: String(e?.message || e) }, { status: 500 })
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

    const item = await UsefulItem.findById(id)
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    if (item.userId.toString() !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await UsefulItem.findByIdAndDelete(id)
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: 'Failed to delete', details: String(e?.message || e) }, { status: 500 })
  }
}
