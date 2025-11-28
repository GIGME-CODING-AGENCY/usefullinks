import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import { getServerSession, toObjectId, getUserFromCookie } from '@/lib/server-auth'
import { ObjectId } from 'mongodb'

interface Playlist {
  _id: ObjectId;
  name: string;
  items: ObjectId[];
  isPublic?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export async function GET(request: NextRequest) {
  const currentUserId = await getUserFromCookie()
  if (!currentUserId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { searchParams } = new URL(request.url)
    const requestedUserId = searchParams.get('userId')
    const { db } = await connectToDatabase()

    // Build filter based on access rights
    const filter: any = {}
    if (requestedUserId) {
      // If requesting specific user's playlists
      if (requestedUserId === currentUserId) {
        // Own playlists - can see all
        filter.userId = toObjectId(requestedUserId)
      } else {
        // Other user's playlists - can only see public ones
        filter.userId = toObjectId(requestedUserId)
        filter.isPublic = true
      }
    } else {
      // No userId specified - return own playlists
      filter.userId = toObjectId(currentUserId)
    }

    const playlists = await db.collection('playlists')
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ playlists })
  } catch (error) {
    console.error('Failed to fetch playlists:', error)
    return NextResponse.json(
      { error: 'Failed to fetch playlists' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const userId = await getUserFromCookie()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { title, description, items = [], isPublic = false } = body

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      )
    }

    const { db } = await connectToDatabase()
    const playlist = await db.collection('playlists').insertOne({
      title,
      description,
      items: items.map((id: string) => toObjectId(id)),
      isPublic,
      userId: toObjectId(userId),
      createdAt: new Date(),
      updatedAt: new Date()
    })

    return NextResponse.json({
      playlist: {
        _id: playlist.insertedId,
        title,
        description,
        items,
        isPublic,
        userId: userId,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })
  } catch (error) {
    console.error('Failed to create playlist:', error)
    return NextResponse.json(
      { error: 'Failed to create playlist' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  const userId = await getUserFromCookie()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { id, title, description, items, isPublic } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Playlist ID is required' },
        { status: 400 }
      )
    }

    const { db } = await connectToDatabase()
    
    // Check ownership
    const existingPlaylist = await db.collection('playlists').findOne({ _id: toObjectId(id) })
    if (!existingPlaylist) {
      return NextResponse.json(
        { error: 'Playlist not found' },
        { status: 404 }
      )
    }
    if (existingPlaylist.userId.toString() !== userId) {
      return NextResponse.json(
        { error: 'Not authorized to edit this playlist' },
        { status: 403 }
      )
    }

    const updates: any = {
      updatedAt: new Date()
    }
    if (title !== undefined) updates.title = title
    if (description !== undefined) updates.description = description
    if (items !== undefined) updates.items = items.map((id: string) => toObjectId(id))
    if (isPublic !== undefined) updates.isPublic = isPublic

    const result = await db.collection('playlists').findOneAndUpdate(
      { _id: toObjectId(id) },
      { $set: updates },
      { returnDocument: 'after' }
    )

    return NextResponse.json({ playlist: result })
  } catch (error) {
    console.error('Failed to update playlist:', error)
    return NextResponse.json(
      { error: 'Failed to update playlist' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  const userId = await getUserFromCookie()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const body = await request.json()
    const { sharedWith } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Playlist ID is required' },
        { status: 400 }
      )
    }

    const { db } = await connectToDatabase()
    
    // Check ownership
    const playlist = await db.collection('playlists').findOne({ _id: toObjectId(id) })
    if (!playlist) {
      return NextResponse.json(
        { error: 'Playlist not found' },
        { status: 404 }
      )
    }
    if (playlist.userId.toString() !== userId) {
      return NextResponse.json(
        { error: 'Not authorized to share this playlist' },
        { status: 403 }
      )
    }

    await db.collection('playlists').updateOne(
      { _id: toObjectId(id) },
      { $set: { sharedWith: sharedWith || [], updatedAt: new Date() } }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to share playlist:', error)
    return NextResponse.json(
      { error: 'Failed to share playlist' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  const userId = await getUserFromCookie()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Playlist ID is required' },
        { status: 400 }
      )
    }

    const { db } = await connectToDatabase()
    
    // Check ownership
    const playlist = await db.collection('playlists').findOne({ _id: toObjectId(id) })
    if (!playlist) {
      return NextResponse.json(
        { error: 'Playlist not found' },
        { status: 404 }
      )
    }
    if (playlist.userId.toString() !== userId) {
      return NextResponse.json(
        { error: 'Not authorized to delete this playlist' },
        { status: 403 }
      )
    }

    await db.collection('playlists').deleteOne({ _id: toObjectId(id) })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete playlist:', error)
    return NextResponse.json(
      { error: 'Failed to delete playlist' },
      { status: 500 }
    )
  }
}
