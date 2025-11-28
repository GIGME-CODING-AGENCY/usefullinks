"use client"

import { useState, useEffect } from 'react'
import { useAuth } from '@/app/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ThumbsUp, MessageSquare, Star, Bookmark, Send, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface Comment {
  _id: string
  user: { _id: string; name: string; email: string }
  text: string
  createdAt: string
}

interface LinkInteractionsProps {
  itemId: string
  initialLikes: number
  initialComments: number
  initialRating: number
  initialRatingCount: number
}

export default function LinkInteractions({ 
  itemId, 
  initialLikes, 
  initialComments, 
  initialRating,
  initialRatingCount 
}: LinkInteractionsProps) {
  const { user } = useAuth()
  const [likes, setLikes] = useState(initialLikes)
  const [isLiked, setIsLiked] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [rating, setRating] = useState(0)
  const [averageRating, setAverageRating] = useState(initialRating)
  const [ratingCount, setRatingCount] = useState(initialRatingCount)
  const [showComments, setShowComments] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      checkLikeStatus()
      checkBookmarkStatus()
    }
  }, [user, itemId])

  const checkLikeStatus = async () => {
    try {
      const res = await fetch(`/api/useful/${itemId}/like-status`)
      if (res.ok) {
        const data = await res.json()
        setIsLiked(data.isLiked)
      }
    } catch (error) {
      console.error('Error checking like status:', error)
    }
  }

  const checkBookmarkStatus = async () => {
    try {
      const res = await fetch(`/api/users/${user?.id}`)
      if (res.ok) {
        const data = await res.json()
        const bookmarks = data.user.bookmarks || []
        setIsBookmarked(bookmarks.some((b: any) => (b._id || b) === itemId))
      }
    } catch (error) {
      console.error('Error checking bookmark status:', error)
    }
  }

  const handleLike = async () => {
    if (!user) {
      toast.error('Please sign in to like links')
      return
    }

    try {
      const res = await fetch(`/api/useful/${itemId}/like`, {
        method: 'POST',
        credentials: 'include'
      })
      
      if (res.ok) {
        const data = await res.json()
        setLikes(data.likes)
        setIsLiked(!isLiked)
        toast.success(isLiked ? 'Like removed' : 'Link liked!')
      }
    } catch (error) {
      toast.error('Failed to update like')
    }
  }

  const handleBookmark = async () => {
    if (!user) {
      toast.error('Please sign in to bookmark links')
      return
    }

    try {
      const res = await fetch(`/api/users/${user.id}/bookmarks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId }),
        credentials: 'include'
      })
      
      if (res.ok) {
        setIsBookmarked(!isBookmarked)
        toast.success(isBookmarked ? 'Bookmark removed' : 'Link bookmarked!')
      }
    } catch (error) {
      toast.error('Failed to update bookmark')
    }
  }

  const handleRate = async (newRating: number) => {
    if (!user) {
      toast.error('Please sign in to rate links')
      return
    }

    try {
      const res = await fetch(`/api/useful/${itemId}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: newRating }),
        credentials: 'include'
      })
      
      if (res.ok) {
        const data = await res.json()
        setRating(newRating)
        setAverageRating(data.averageRating)
        setRatingCount(data.totalRatings)
        toast.success('Rating submitted!')
      }
    } catch (error) {
      toast.error('Failed to submit rating')
    }
  }

  const loadComments = async () => {
    try {
      const res = await fetch(`/api/useful/${itemId}/comments`)
      if (res.ok) {
        const data = await res.json()
        setComments(data)
      }
    } catch (error) {
      console.error('Error loading comments:', error)
    }
  }

  const handleComment = async () => {
    if (!user) {
      toast.error('Please sign in to comment')
      return
    }

    if (!newComment.trim()) return

    setLoading(true)
    try {
      const res = await fetch(`/api/useful/${itemId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newComment }),
        credentials: 'include'
      })
      
      if (res.ok) {
        const comment = await res.json()
        setComments(prev => [...prev, comment])
        setNewComment('')
        toast.success('Comment added!')
      }
    } catch (error) {
      toast.error('Failed to add comment')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Delete this comment?')) return

    try {
      const res = await fetch(`/api/useful/${itemId}/comments?commentId=${commentId}`, {
        method: 'DELETE',
        credentials: 'include'
      })
      
      if (res.ok) {
        setComments(prev => prev.filter(c => c._id !== commentId))
        toast.success('Comment deleted')
      }
    } catch (error) {
      toast.error('Failed to delete comment')
    }
  }

  return (
    <div className="space-y-4">
      {/* Action Buttons */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          className={`flex items-center gap-2 ${isLiked ? 'text-green-400' : 'text-gray-400'} hover:text-green-400`}
        >
          <ThumbsUp className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
          <span>{likes}</span>
        </Button>

        <Dialog open={showComments} onOpenChange={setShowComments}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={loadComments}
              className="flex items-center gap-2 text-gray-400 hover:text-blue-400"
            >
              <MessageSquare className="h-4 w-4" />
              <span>{initialComments}</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[85vh] bg-gray-900 border-gray-800 p-0 flex flex-col">
            <DialogHeader className="px-6 py-4 border-b border-gray-800 flex-shrink-0">
              <DialogTitle className="text-xl font-bold text-white">Comments</DialogTitle>
            </DialogHeader>
            
            {/* Comments List */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {comments.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No comments yet</p>
                  <p className="text-gray-500 text-sm mt-1">Be the first to share your thoughts</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {comments.map((comment) => (
                    <div key={comment._id} className="flex gap-3 group">
                      {/* Avatar */}
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-400 rounded-full flex items-center justify-center text-white font-semibold">
                          {comment.user.name?.[0]?.toUpperCase() || comment.user.email[0].toUpperCase()}
                        </div>
                      </div>
                      
                      {/* Comment Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white font-semibold hover:underline cursor-pointer">
                            {comment.user.name || comment.user.email.split('@')[0]}
                          </span>
                          <span className="text-gray-500 text-sm">
                            · {new Date(comment.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                          {user && comment.user._id === user.id && (
                            <button
                              onClick={() => handleDeleteComment(comment._id)}
                              className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300 p-1"
                              title="Delete comment"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-gray-200 text-[15px] leading-relaxed break-words">
                          {comment.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Comment Input */}
            {user && (
              <div className="px-6 py-4 border-t border-gray-800 flex-shrink-0">
                <div className="flex gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-400 rounded-full flex items-center justify-center text-white font-semibold">
                      {user.name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                    </div>
                  </div>
                  <div className="flex-1 flex gap-2">
                    <Input
                      placeholder="Post your reply"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="bg-transparent border-0 border-b border-gray-700 rounded-none focus-visible:ring-0 focus-visible:border-green-400 text-white placeholder:text-gray-500 px-0"
                      onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleComment()}
                      disabled={loading}
                    />
                    <Button 
                      onClick={handleComment} 
                      disabled={loading || !newComment.trim()} 
                      size="sm"
                      className="bg-green-500 hover:bg-green-600 text-white rounded-full px-4 disabled:opacity-50"
                    >
                      {loading ? 'Posting...' : 'Reply'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleBookmark}
          className={`flex items-center gap-2 ${isBookmarked ? 'text-green-400' : 'text-gray-400'} hover:text-green-400`}
        >
          <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
        </Button>

        <div className="flex items-center gap-2">
          <div className="flex items-center">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={`star-${itemId}-${star}`}
                onClick={() => handleRate(star)}
                className={`p-1 ${star <= rating ? 'text-yellow-400' : 'text-gray-400'} hover:text-yellow-400`}
              >
                <Star className={`h-4 w-4 ${star <= rating ? 'fill-current' : ''}`} />
              </button>
            ))}
          </div>
          {averageRating > 0 && (
            <span className="text-sm text-gray-400">
              {averageRating.toFixed(1)} ({ratingCount})
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
