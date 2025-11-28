import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { getUserFromCookie } from '@/lib/server-auth'

// GET - Get friends, sent requests, and received requests
export async function GET(req: NextRequest) {
  try {
    const userId = await getUserFromCookie()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await dbConnect()

    const userData = await User.findById(userId)
      .populate('friends', 'name email avatar')
      .populate('friendRequestsSent', 'name email avatar')
      .populate('friendRequestsReceived', 'name email avatar')

    return NextResponse.json({
      friends: userData?.friends || [],
      sentRequests: userData?.friendRequestsSent || [],
      receivedRequests: userData?.friendRequestsReceived || []
    })
  } catch (error) {
    console.error('Error fetching friends:', error)
    return NextResponse.json({ error: 'Failed to fetch friends' }, { status: 500 })
  }
}

// POST - Send friend request
export async function POST(req: NextRequest) {
  try {
    const userId = await getUserFromCookie()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { friendId } = await req.json()

    await dbConnect()

    // Check if already friends or request exists
    const currentUser = await User.findById(userId)
    if (currentUser?.friends?.includes(friendId)) {
      return NextResponse.json({ error: 'Already friends' }, { status: 400 })
    }
    if (currentUser?.friendRequestsSent?.includes(friendId)) {
      return NextResponse.json({ error: 'Request already sent' }, { status: 400 })
    }

    // Add to sent requests
    await User.findByIdAndUpdate(userId, {
      $addToSet: { friendRequestsSent: friendId }
    })

    // Add to received requests
    await User.findByIdAndUpdate(friendId, {
      $addToSet: { friendRequestsReceived: userId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error sending friend request:', error)
    return NextResponse.json({ error: 'Failed to send request' }, { status: 500 })
  }
}

// PATCH - Accept friend request
export async function PATCH(req: NextRequest) {
  try {
    const userId = await getUserFromCookie()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { friendId } = await req.json()

    await dbConnect()

    // Clean up all requests between both users and add to friends
    await User.findByIdAndUpdate(userId, {
      $pull: { 
        friendRequestsReceived: friendId,
        friendRequestsSent: friendId 
      },
      $addToSet: { friends: friendId }
    })

    await User.findByIdAndUpdate(friendId, {
      $pull: { 
        friendRequestsSent: userId,
        friendRequestsReceived: userId 
      },
      $addToSet: { friends: userId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error accepting friend request:', error)
    return NextResponse.json({ error: 'Failed to accept request' }, { status: 500 })
  }
}

// DELETE - Decline friend request or remove friend
export async function DELETE(req: NextRequest) {
  try {
    const userId = await getUserFromCookie()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const friendId = searchParams.get('friendId')
    const action = searchParams.get('action') // 'decline' or 'remove'

    await dbConnect()

    if (action === 'decline') {
      // Remove from received requests
      await User.findByIdAndUpdate(userId, {
        $pull: { friendRequestsReceived: friendId }
      })
      // Remove from sent requests
      await User.findByIdAndUpdate(friendId, {
        $pull: { friendRequestsSent: userId }
      })
    } else {
      // Remove from friends
      await User.findByIdAndUpdate(userId, {
        $pull: { friends: friendId }
      })
      await User.findByIdAndUpdate(friendId, {
        $pull: { friends: userId }
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing friend:', error)
    return NextResponse.json({ error: 'Failed to remove friend' }, { status: 500 })
  }
}
