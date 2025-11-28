"use server"

import { connectToDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'
import { getUserFromCookie } from '@/lib/server-auth'
import { IUser } from '@/models/User'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

// Get all users with optional filtering/pagination
export async function GET(request: NextRequest) {
  const userId = await getUserFromCookie()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const sort = searchParams.get('sort') || '-createdAt'
    const filters: any = {}

    // Add search filter
    if (search) {
      filters.$or = [
        { email: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } }
      ]
    }

  const { db } = await connectToDatabase()
  // load user from DB to check admin flag
  const currentUser = await db.collection('users').findOne({ _id: new ObjectId(userId) })
    if (!currentUser || !currentUser.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const skip = (page - 1) * limit

    // Get total count for pagination
    const total = await db.collection('users').countDocuments(filters)

    // Get users with pagination
    const users = await db.collection('users')
      .find(filters)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .project({
        password: 0, // Exclude sensitive fields
        firebasePrivateKey: 0
      })
      .toArray()

    return NextResponse.json({
      users,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Failed to fetch users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    )
  }
}

// Update user (admin only)
export async function PATCH(request: NextRequest) {
  const userId = await getUserFromCookie()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { id, update } = body

    if (!id || !update) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Only allow updating specific fields
    const allowedFields = ['name', 'isAdmin', 'freeDownloads']
    const sanitizedUpdate = Object.keys(update).reduce((acc: any, key) => {
      if (allowedFields.includes(key)) {
        acc[key] = update[key]
      }
      return acc
    }, {})

  const { db } = await connectToDatabase()
  const currentUser = await db.collection('users').findOne({ _id: new ObjectId(userId) })
    if (!currentUser || !currentUser.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const result = await db.collection('users').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: sanitizedUpdate },
      { returnDocument: 'after' }
    )

    if (!result) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Remove sensitive fields
    const { password, firebasePrivateKey, ...safeUser } = result

    return NextResponse.json({ user: safeUser })
  } catch (error) {
    console.error('Failed to update user:', error)
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    )
  }
}

// Delete user (admin only)
export async function DELETE(request: NextRequest) {
  const userId = await getUserFromCookie()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Missing user ID' },
        { status: 400 }
      )
    }

  const { db } = await connectToDatabase()
  const currentUser = await db.collection('users').findOne({ _id: new ObjectId(userId) })
    if (!currentUser || !currentUser.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Delete user's data first
    await Promise.all([
      db.collection('banners').deleteMany({ userId: id }),
      db.collection('usefulitems').deleteMany({ userId: id })
    ])

  // Then delete the user
  const result = await db.collection('users').deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete user:', error)
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    )
  }
}
