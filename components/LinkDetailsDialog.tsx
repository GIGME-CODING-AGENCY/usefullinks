"use client"

import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/app/auth-context'
import { toast } from 'sonner'

interface UsefulItem {
  _id: string;
  title: string;
  url: string;
  category?: string;
  description?: string;
  likes: number;
  comments?: number;
  thumbnail?: string;
  ratings?: { userId: string; rating: number; }[];
  averageRating?: number;
  additionalLinks?: {
    title: string;
    url: string;
    description?: string;
    thumbnail?: string;
  }[];
}

interface Playlist {
  _id: string
  name: string
  items: string[]
}

interface LinkDetailsDialogProps {
  item: UsefulItem | null
  onClose: () => void
}

export default function LinkDetailsDialog({ item, onClose }: LinkDetailsDialogProps) {
  const { user } = useAuth()
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [likes, setLikes] = useState(0)
  const [isLiked, setIsLiked] = useState(false)

  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [userRating, setUserRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [averageRating, setAverageRating] = useState(item?.averageRating || 0)

  useEffect(() => {
    if (item) {
      setLikes(item.likes)
      fetchComments()
      fetchLikeStatus()
      setAverageRating(item.averageRating || 0)
      
      // Set user's existing rating if they have rated before
      if (item.ratings && user) {
        const existingRating = item.ratings.find(r => r.userId === user.id)
        if (existingRating) {
          setUserRating(existingRating.rating)
        } else {
          setUserRating(0)
        }
      }
    }
  }, [item])

  useEffect(() => {
    if (item) {
      fetchPlaylists()
    }
  }, [item])

  const fetchPlaylists = async () => {
    try {
      const response = await fetch('/api/playlists')
      if (!response.ok) throw new Error('Failed to fetch playlists')
      const data = await response.json()
      setPlaylists(data)
    } catch (error) {
      console.error('Error fetching playlists:', error)
    }
  }

  const addToPlaylist = async (playlistId: string) => {
    if (!item) return
    try {
      const response = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playlistId,
          itemId: item._id,
          action: 'add'
        })
      })

      if (!response.ok) throw new Error('Failed to add to playlist')
      toast.success('Added to playlist')
    } catch (error) {
      toast.error('Error adding to playlist')
    }
  }

  const fetchComments = async () => {
    if (!item) return
    try {
      const res = await fetch(`/api/useful/${item._id}/comments`)
      const data = await res.json()
      if (data.comments) {
        setComments(data.comments)
      }
    } catch (error) {
      console.error('Error fetching comments:', error)
    }
  }

  const fetchLikeStatus = async () => {
    if (!item || !user) return
    try {
      const res = await fetch(`/api/useful/${item._id}/like-status`)
      const data = await res.json()
      if (res.ok) {
        setIsLiked(data.isLiked)
      }
    } catch (error) {
      console.error('Error fetching like status:', error)
    }
  }

  const handleLike = async () => {
    if (!item || !user) return
    try {
      const res = await fetch(`/api/useful/${item._id}/like`, { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        setLikes(data.likes)
        setIsLiked(!isLiked)
      }
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  const handleAddComment = async () => {
    if (!item || !user || !newComment.trim()) return
    try {
      const res = await fetch(`/api/useful/${item._id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment: newComment }),
      })
      const data = await res.json()
      if (res.ok) {
        setComments(data.comments)
        setNewComment('')
      }
    } catch (error) {
      console.error('Error adding comment:', error)
      toast.error('Failed to add comment')
    }
  }

  const handleRate = async (rating: number) => {
    if (!item || !user) return
    try {
      const res = await fetch(`/api/useful/${item._id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating }),
      })
      
      if (!res.ok) throw new Error('Failed to rate')
      const data = await res.json()
      setUserRating(rating)
      setAverageRating(data.averageRating)
      toast.success('Rating updated')
    } catch (error) {
      console.error('Error rating:', error)
      toast.error('Failed to update rating')
    }
  }

  return (
    <Dialog open={!!item} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        {item && (
          <>
            <DialogHeader>
              <DialogTitle>{item.title}</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              {item.thumbnail && (
                <img src={item.thumbnail} alt={item.title} className="w-full h-48 object-cover rounded-lg mb-3" />
              )}
              <p className="text-sm text-gray-500">{item.description}</p>
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                Visit Link
              </a>
              <div className="flex items-center mt-4 space-x-4">
                <Button onClick={handleLike} variant={isLiked ? 'secondary' : 'default'}>
                  {likes} {likes === 1 ? 'Like' : 'Likes'}
                </Button>

                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      className="focus:outline-none"
                      onMouseEnter={() => setHoveredRating(rating)}
                      onMouseLeave={() => setHoveredRating(0)}
                      onClick={() => handleRate(rating)}
                    >
                      <svg
                        className={`w-5 h-5 ${
                          rating <= (hoveredRating || userRating || averageRating)
                            ? 'text-yellow-400'
                            : 'text-gray-300'
                        } transition-colors`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  ))}
                  <span className="text-sm text-gray-500 ml-2">{averageRating.toFixed(1)}</span>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">Add to Playlist</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Select Playlist</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {playlists.length > 0 ? (
                      playlists.map((playlist) => (
                        <DropdownMenuItem
                          key={playlist._id}
                          onClick={() => addToPlaylist(playlist._id)}
                        >
                          {playlist.name}
                        </DropdownMenuItem>
                      ))
                    ) : (
                      <DropdownMenuItem disabled>No playlists found</DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {item.additionalLinks && item.additionalLinks.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-3">Additional Resources</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {item.additionalLinks.map((link, idx) => (
                      <a
                        key={idx}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        {link.thumbnail && (
                          <img
                            src={link.thumbnail}
                            alt={link.title}
                            className="w-16 h-16 object-cover rounded"
                          />
                        )}
                        <div>
                          <h4 className="font-medium text-blue-600 hover:text-blue-800">
                            {link.title}
                          </h4>
                          {link.description && (
                            <p className="text-sm text-gray-600">{link.description}</p>
                          )}
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-4">
                <h3 className="font-semibold">Comments</h3>
                <div className="mt-2 space-y-2">
                  {comments.map(comment => (
                    <div key={comment._id} className="flex items-start space-x-2">
                      <img src={comment.user.picture} alt={comment.user.name} className="w-8 h-8 rounded-full" />
                      <div>
                        <p className="font-semibold">{comment.user.name}</p>
                        <p className="text-sm text-gray-500">{comment.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {user && (
                  <div className="mt-4">
                    <Textarea
                      value={newComment}
                      onChange={e => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                    />
                    <Button onClick={handleAddComment} className="mt-2">Add Comment</Button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
