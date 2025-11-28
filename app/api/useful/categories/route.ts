"use server"

import { connectToDatabase } from '@/lib/mongodb'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { db } = await connectToDatabase()

    // Get categories with their usage counts
    const categories = await db.collection('usefulitems').aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          name: { $ifNull: ['$_id', 'Uncategorized'] },
          count: 1
        }
      },
      {
        $sort: { count: -1 }
      }
    ]).toArray()

    return NextResponse.json({
      categories
    })
  } catch (error) {
    console.error('Failed to fetch categories:', error)
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    )
  }
}
