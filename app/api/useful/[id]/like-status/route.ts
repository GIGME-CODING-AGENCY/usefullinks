import { NextResponse } from 'next/server'
import db from '@/lib/mongodb'
import UsefulItem from '@/models/UsefulItem'
import { getUserFromCookie } from '@/lib/server-auth'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const userId = await getUserFromCookie()
    if (!userId) return NextResponse.json({ isLiked: false })

    await db
    const item = await UsefulItem.findById(id)
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const isLiked = item.likes.some((likeId: any) => likeId.toString() === userId.toString())

    return NextResponse.json({ isLiked })
  } catch (e: any) {
    return NextResponse.json({ error: 'Failed to check like status' }, { status: 500 })
  }
}