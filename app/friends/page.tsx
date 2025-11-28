'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../auth-context'
import AuthGuard from '@/components/AuthGuard'
import { Search, UserPlus, Check, X, Users } from 'lucide-react'
import { toast } from 'sonner'

interface User {
  _id: string
  name?: string
  email: string
  avatar?: string
}

export default function FriendsPage() {
  const { user } = useAuth()
  const [friends, setFriends] = useState<User[]>([])
  const [sentRequests, setSentRequests] = useState<User[]>([])
  const [receivedRequests, setReceivedRequests] = useState<User[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFriends()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.length >= 2) {
        searchUsers()
      } else {
        setSearchResults([])
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const fetchFriends = async () => {
    try {
      const res = await fetch('/api/friends')
      const data = await res.json()
      setFriends(data.friends || [])
      setSentRequests(data.sentRequests || [])
      setReceivedRequests(data.receivedRequests || [])
    } catch (error) {
      toast.error('Failed to load friends')
    } finally {
      setLoading(false)
    }
  }

  const searchUsers = async () => {
    try {
      const res = await fetch(`/api/friends/search?q=${encodeURIComponent(searchQuery)}`)
      const data = await res.json()
      setSearchResults(data.users || [])
    } catch (error) {
      console.error('Search failed:', error)
    }
  }

  const sendRequest = async (friendId: string) => {
    try {
      const res = await fetch('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ friendId })
      })
      if (res.ok) {
        toast.success('Friend request sent')
        fetchFriends()
        setSearchQuery('')
        setSearchResults([])
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to send request')
      }
    } catch (error) {
      toast.error('Failed to send request')
    }
  }

  const acceptRequest = async (friendId: string) => {
    try {
      const res = await fetch('/api/friends', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ friendId })
      })
      if (res.ok) {
        toast.success('Friend request accepted')
        fetchFriends()
      }
    } catch (error) {
      toast.error('Failed to accept request')
    }
  }

  const declineRequest = async (friendId: string) => {
    try {
      const res = await fetch(`/api/friends?friendId=${friendId}&action=decline`, {
        method: 'DELETE'
      })
      if (res.ok) {
        toast.success('Request declined')
        fetchFriends()
      }
    } catch (error) {
      toast.error('Failed to decline request')
    }
  }

  const removeFriend = async (friendId: string) => {
    try {
      const res = await fetch(`/api/friends?friendId=${friendId}&action=remove`, {
        method: 'DELETE'
      })
      if (res.ok) {
        toast.success('Friend removed')
        fetchFriends()
      }
    } catch (error) {
      toast.error('Failed to remove friend')
    }
  }

  const isFriend = (userId: string) => friends.some(f => f._id === userId)
  const isRequestSent = (userId: string) => sentRequests.some(f => f._id === userId)

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white container-padding section-padding">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold mb-6 bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
            Friends
          </h1>

          {/* Search */}
          <div className="mb-8 bg-white/5 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            {searchResults.length > 0 && (
              <div className="mt-4 space-y-2">
                {searchResults.map((u) => (
                  <div key={u._id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-400 to-blue-400 flex items-center justify-center text-white font-semibold">
                        {(u.name || u.email)[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium">{u.name || 'User'}</p>
                        <p className="text-sm text-gray-400">{u.email}</p>
                      </div>
                    </div>
                    {isFriend(u._id) ? (
                      <span className="text-sm text-green-400">Friends</span>
                    ) : isRequestSent(u._id) ? (
                      <span className="text-sm text-gray-400">Request Sent</span>
                    ) : (
                      <button
                        onClick={() => sendRequest(u._id)}
                        className="px-4 py-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg hover:opacity-90 transition flex items-center gap-2"
                      >
                        <UserPlus className="h-4 w-4" />
                        Add
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Friend Requests */}
          {receivedRequests.length > 0 && (
            <div className="mb-8 bg-white/5 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-green-400" />
                Friend Requests ({receivedRequests.length})
              </h2>
              <div className="space-y-3">
                {receivedRequests.map((u) => (
                  <div key={u._id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-400 to-blue-400 flex items-center justify-center text-white font-semibold">
                        {(u.name || u.email)[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium">{u.name || 'User'}</p>
                        <p className="text-sm text-gray-400">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => acceptRequest(u._id)}
                        className="p-2 bg-green-500 rounded-lg hover:bg-green-600 transition"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => declineRequest(u._id)}
                        className="p-2 bg-red-500 rounded-lg hover:bg-red-600 transition"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Friends List */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
            <h2 className="text-xl font-semibold mb-4">My Friends ({friends.length})</h2>
            {friends.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No friends yet. Search and add friends above!</p>
            ) : (
              <div className="space-y-3">
                {friends.map((u) => (
                  <div key={u._id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-400 to-blue-400 flex items-center justify-center text-white font-semibold">
                        {(u.name || u.email)[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium">{u.name || 'User'}</p>
                        <p className="text-sm text-gray-400">{u.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFriend(u._id)}
                      className="px-3 py-1 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
