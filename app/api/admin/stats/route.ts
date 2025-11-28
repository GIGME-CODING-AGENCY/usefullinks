"use server"

import { connectToDatabase } from '@/lib/mongodb'
import { getUserFromCookie, toObjectId } from '@/lib/server-auth'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

// Calculate and return system stats for admin dashboard
export async function GET(request: NextRequest) {
  const userId = await getUserFromCookie()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { db } = await connectToDatabase()
    const currentUser = await db.collection('users').findOne({ _id: toObjectId(userId) })
    if (!currentUser || !currentUser.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Gather statistics in parallel
    const [
      totalUsers,
      totalLinks,
      totalBanners,
      recentUsersCount,
      topCategories,
      linkStats
    ] = await Promise.all([
      // Total users
      db.collection('users').countDocuments(),
      
      // Total useful links
      db.collection('usefulitems').countDocuments(),
      
      // Total banners
      db.collection('banners').countDocuments(),
      
      // Users who joined in last 30 days
      db.collection('users').countDocuments({
        createdAt: { 
          $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) 
        }
      }),
      
      // Top categories
      db.collection('usefulitems').aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]).toArray(),
      
      // Link statistics by date
      db.collection('usefulitems').aggregate([
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt'
              }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id': -1 } },
        { $limit: 30 }
      ]).toArray()
    ])

    // Format categories for response
    const categories = topCategories.map(cat => ({
      name: cat._id || 'Uncategorized',
      count: cat.count
    }))

    // Format link stats for charting
    const linksByDate = linkStats.reduce((acc: any, stat) => {
      acc[stat._id] = stat.count
      return acc
    }, {})

    return NextResponse.json({
      totalUsers,
      totalLinks,
      totalBanners,
      newUsers: recentUsersCount,
      topCategories: categories,
      linkGrowth: linksByDate,
      // Add any calculated metrics
      averageLinksPerUser: totalUsers ? (totalLinks / totalUsers).toFixed(1) : 0
    })
  } catch (error) {
    console.error('Failed to fetch stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
