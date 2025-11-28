"use client"

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/app/auth-context'
import AuthGuard from '@/components/AuthGuard'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Bookmark, ExternalLink, Trash2 } from 'lucide-react'

export default function BookmarksPage() {
  const { user, loading } = useAuth()
  const [bookmarks, setBookmarks] = useState<any[]>([])
  const [loadingBookmarks, setLoadingBookmarks] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      fetchBookmarks()
    }
  }, [loading, user])

  const fetchBookmarks = async () => {
    if (!user) return
    setLoadingBookmarks(true)
    try {
      const res = await fetch(`/api/users/${user.id}`)
      if (!res.ok) throw new Error('Failed')
      const data = await res.json()
      setBookmarks(data.user.bookmarks || [])
    } catch (err) {
      console.error(err)
      toast.error('Failed to fetch bookmarks')
    } finally { setLoadingBookmarks(false) }
  }

  const toggle = async (itemId: string) => {
    if (!user) return
    try {
      const res = await fetch(`/api/users/${user.id}/bookmarks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId }),
        credentials: 'include'
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setBookmarks(data.bookmarks || [])
      toast.success('Bookmark removed')
    } catch (err) {
      console.error(err)
      toast.error('Failed to update bookmarks')
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-4 py-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-green-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '3s'}}></div>
      </div>
      
      <div className="relative max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-4 flex items-center justify-center gap-3">
            <Bookmark className="h-12 w-12 text-green-400" />
            Your Bookmarks
          </h1>
          <p className="text-gray-400 text-lg">
            Your saved links for later reading
          </p>
        </div>

        {loadingBookmarks ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="p-6 bg-gray-900/60 border-white/10 rounded-2xl backdrop-blur-xl animate-pulse">
                <div className="space-y-4">
                  <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-700 rounded w-full"></div>
                  <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                </div>
              </Card>
            ))}
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-gray-900/60 border border-white/10 rounded-2xl p-12 backdrop-blur-xl max-w-md mx-auto">
              <Bookmark className="h-16 w-16 text-gray-500 mx-auto mb-6" />
              <h3 className="text-xl font-semibold text-white mb-4">No bookmarks yet</h3>
              <p className="text-gray-400 mb-6">
                Start bookmarking links you want to read later
              </p>
              <Button asChild className="bg-gradient-to-r from-green-500 to-blue-500">
                <a href="/explore">Explore Links</a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookmarks.map((bookmark: any) => (
              <Card key={bookmark._id || bookmark} className="group relative p-6 bg-gray-900/60 border-white/10 rounded-2xl backdrop-blur-xl hover:bg-gray-900/80 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-green-500/10">
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-blue-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-bold text-xl text-white mb-2 group-hover:bg-gradient-to-r group-hover:from-green-400 group-hover:to-blue-400 group-hover:bg-clip-text group-hover:text-transparent transition-all">
                        {bookmark.title || 'Untitled'}
                      </h3>
                      {bookmark.url && (
                        <a
                          href={bookmark.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-400 hover:text-green-300 text-sm flex items-center gap-2 font-medium transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Visit Link
                        </a>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggle(bookmark._id || bookmark)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {bookmark.description && (
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {bookmark.description}
                    </p>
                  )}
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-xs text-gray-400">Bookmarked</span>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-2 h-2 bg-gradient-to-r from-green-400 to-blue-400 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
      </div>
    </AuthGuard>
  )
}
