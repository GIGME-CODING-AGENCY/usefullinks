export const runtime = 'nodejs'

import { NextResponse } from 'next/server'
import db from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import UsefulItem from '../../../../../models/UsefulItem'
import { getUserFromCookie } from '../../../../../lib/server-auth'

export async function POST(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const authUserId = await getUserFromCookie()
    if (!authUserId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { userId } = await params
    if (authUserId !== userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    await db
    const body = await request.json() as { itemId?: string }
    const { itemId } = body
    if (!itemId) return NextResponse.json({ error: 'Missing itemId' }, { status: 400 })

    const item = await UsefulItem.findById(itemId)
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const user = await User.findById(userId)
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const idx = (user.bookmarks || []).findIndex((id: any) => id.toString() === itemId)
    if (idx === -1) {
      // add
      user.bookmarks = [...(user.bookmarks || []), item._id]
    } else {
      // remove
      user.bookmarks = (user.bookmarks || []).filter((id: any) => id.toString() !== itemId)
    }

    await user.save()

    return NextResponse.json({ bookmarks: user.bookmarks })
  } catch (e: any) {
    console.error('[BOOKMARKS] Error:', e)
    return NextResponse.json({ error: 'Failed to toggle bookmark', details: String(e?.message || e) }, { status: 500 })
  }
}
