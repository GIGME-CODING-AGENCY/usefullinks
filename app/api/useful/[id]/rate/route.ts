import { NextResponse } from 'next/server'
import db from '@/lib/mongodb'
import UsefulItem from '@/models/UsefulItem'
import { getUserFromCookie } from '@/lib/server-auth'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const userId = await getUserFromCookie()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { rating } = await request.json()
    if (typeof rating !== 'number' || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Invalid rating' }, { status: 400 })
    }

    await db

    const item = await UsefulItem.findById(id)
    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    }

    if (!item.ratings) {
      item.ratings = []
    }

    const existingRatingIndex = item.ratings.findIndex(
      (r: any) => r.userId.toString() === userId.toString()
    )

    if (existingRatingIndex >= 0) {
      item.ratings[existingRatingIndex].rating = rating
    } else {
      item.ratings.push({ userId, rating })
    }

    const totalRating = item.ratings.reduce((sum: number, r: any) => sum + r.rating, 0)
    item.averageRating = totalRating / item.ratings.length

    await item.save()

    return NextResponse.json({ 
      averageRating: item.averageRating,
      totalRatings: item.ratings.length
    })
  } catch (error) {
    console.error('Error updating rating:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}