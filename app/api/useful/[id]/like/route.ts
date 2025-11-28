import { NextResponse } from 'next/server'
import db from '@/lib/mongodb'
import UsefulItem from '@/models/UsefulItem'
import { getUserFromCookie } from '@/lib/server-auth'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const userId = await getUserFromCookie()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await db
    const item = await UsefulItem.findById(id)
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const userIdStr = userId.toString()
    const userIndex = item.likes.findIndex((likeId: any) => likeId.toString() === userIdStr)

    if (userIndex === -1) {
      item.likes.push(userId)
    } else {
      item.likes.splice(userIndex, 1)
    }

    await item.save()

    return NextResponse.json({ likes: item.likes.length })
  } catch (e: any) {
    return NextResponse.json({ error: 'Failed to update likes', details: String(e?.message || e) }, { status: 500 })
  }
}