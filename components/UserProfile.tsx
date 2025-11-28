"use client"

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { User, Link2, Heart, MessageSquare, Calendar, Globe, Lock } from 'lucide-react'

interface UserProfileProps {
  userId: string
  isOwnProfile?: boolean
}

interface ProfileData {
  user: {
    _id: string
    name: string
    email: string
    avatar?: string
    createdAt: string
  }
  stats: {
    totalLinks: number
    totalLikes: number
    totalComments: number
    publicCollections: number
  }
  recentLinks: Array<{
    _id: string
    title: string
    url: string
    category: string
    likes: number
    createdAt: string
  }>
  collections: Array<{
    _id: string
    name: string
    itemCount: number
    isPublic: boolean
  }>
}

export default function UserProfile({ userId, isOwnProfile = false }: UserProfileProps) {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('links')

  useEffect(() => {
    fetchProfile()
  }, [userId])

  const fetchProfile = async () => {
    try {
      const res = await fetch(`/api/users/${userId}/profile`)
      if (res.ok) {
        const data = await res.json()
        setProfile(data)
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card className="p-6 bg-gray-900/60 border-white/10 backdrop-blur-xl animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-gray-700 rounded-full"></div>
            <div className="space-y-2">
              <div className="h-6 w-32 bg-gray-700 rounded"></div>
              <div className="h-4 w-48 bg-gray-700 rounded"></div>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="text-center py-8">
        <User className="h-12 w-12 text-gray-500 mx-auto mb-4" />
        <p className="text-gray-400">User not found</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card className="p-6 bg-gray-900/60 border-white/10 backdrop-blur-xl">
        <div className="flex items-start gap-6">
          <Avatar className="w-20 h-20">
            <AvatarImage src={profile.user.avatar} alt={profile.user.name} />
            <AvatarFallback className="bg-gradient-to-br from-green-400 to-blue-400 text-white text-2xl font-bold">
              {profile.user.name?.[0] || profile.user.email[0]}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-white">{profile.user.name || 'Anonymous User'}</h1>
              <p className="text-gray-400">{profile.user.email}</p>
              <div className="flex items-center gap-2 mt-2 text-sm text-gray-400">
                <Calendar className="h-4 w-4" />
                <span>Joined {new Date(profile.user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">{profile.stats.totalLinks}</div>
                <div className="text-sm text-gray-400">Links Shared</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">{profile.stats.totalLikes}</div>
                <div className="text-sm text-gray-400">Likes Received</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400">{profile.stats.totalComments}</div>
                <div className="text-sm text-gray-400">Comments</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400">{profile.stats.publicCollections}</div>
                <div className="text-sm text-gray-400">Collections</div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2">
        <Button
          variant={activeTab === 'links' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('links')}
          className={activeTab === 'links' ? 'bg-gradient-to-r from-green-500 to-blue-500' : ''}
        >
          <Link2 className="h-4 w-4 mr-2" />
          Recent Links
        </Button>
        <Button
          variant={activeTab === 'collections' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('collections')}
          className={activeTab === 'collections' ? 'bg-gradient-to-r from-green-500 to-blue-500' : ''}
        >
          <User className="h-4 w-4 mr-2" />
          Collections
        </Button>
      </div>

      {/* Content */}
      {activeTab === 'links' && (
        <div className="space-y-4">
          {profile.recentLinks.map(link => (
            <Card key={link._id} className="p-4 bg-gray-900/60 border-white/10 backdrop-blur-xl hover:bg-gray-900/80 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-lg font-semibold text-green-400 hover:text-green-300 hover:underline"
                  >
                    {link.title}
                  </a>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                    <Badge variant="outline" className="bg-gray-800/50">
                      {link.category}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Heart className="h-4 w-4" />
                      <span>{link.likes}</span>
                    </div>
                    <span>{new Date(link.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
          
          {profile.recentLinks.length === 0 && (
            <div className="text-center py-8">
              <Link2 className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">No links shared yet</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'collections' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {profile.collections.map(collection => (
            <Card key={collection._id} className="p-4 bg-gray-900/60 border-white/10 backdrop-blur-xl hover:bg-gray-900/80 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-white">{collection.name}</h3>
                {collection.isPublic ? (
                  <Globe className="h-4 w-4 text-blue-400" />
                ) : (
                  <Lock className="h-4 w-4 text-gray-400" />
                )}
              </div>
              <p className="text-sm text-gray-400">{collection.itemCount} links</p>
            </Card>
          ))}
          
          {profile.collections.length === 0 && (
            <div className="col-span-full text-center py-8">
              <User className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">No public collections</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}