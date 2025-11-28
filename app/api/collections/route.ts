import { NextResponse } from 'next/server'
import db from '@/lib/mongodb'
import { getUserFromCookie } from '@/lib/server-auth'
import User from '@/models/User'

export async function GET(request: Request) {
  try {
    const userId = await getUserFromCookie()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await db
    const user = await User.findById(userId).populate('playlists.items')
    
    return NextResponse.json({ collections: user?.playlists || [] })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch collections' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getUserFromCookie()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, description, isPublic } = await request.json()
    
    if (!name) {
      return NextResponse.json({ error: 'Collection name is required' }, { status: 400 })
    }

    await db
    const user = await User.findById(userId)
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const newCollection = {
      name,
      description: description || '',
      isPublic: isPublic || false,
      items: [],
      createdAt: new Date()
    }

    user.playlists = user.playlists || []
    user.playlists.push(newCollection)
    await user.save()

    return NextResponse.json({ collection: newCollection }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create collection' }, { status: 500 })
  }
}