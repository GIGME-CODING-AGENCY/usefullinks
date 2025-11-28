"use client"

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/app/auth-context'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'

interface Playlist {
  _id: string;
  title: string;
  description?: string;
  items: string[];
  isPublic?: boolean;
  sharedWith?: string[];
  createdAt: string;
}

interface Friend {
  _id: string;
  name?: string;
  email: string;
}

export default function PlaylistsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [loadingPlaylists, setLoadingPlaylists] = useState(false)
  const [creating, setCreating] = useState(false)
  const [friends, setFriends] = useState<Friend[]>([])
  const [sharingPlaylist, setSharingPlaylist] = useState<string | null>(null)
  const [selectedFriends, setSelectedFriends] = useState<string[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [playlistToDelete, setPlaylistToDelete] = useState<string | null>(null)

  const loadPlaylists = async () => {
    if (!user) return
    setLoadingPlaylists(true)
    try {
      const res = await fetch('/api/playlists')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setPlaylists(data.playlists || [])
    } catch (err) {
      console.error(err)
      toast.error('Failed to load playlists')
    } finally {
      setLoadingPlaylists(false)
    }
  }

  useEffect(() => { 
    if (!loading) {
      loadPlaylists()
      loadFriends()
    }
  }, [loading])

  const loadFriends = async () => {
    try {
      const res = await fetch('/api/friends')
      const data = await res.json()
      setFriends(data.friends || [])
    } catch (err) {
      console.error('Failed to load friends:', err)
    }
  }

  const sharePlaylist = async (playlistId: string) => {
    try {
      const res = await fetch(`/api/playlists?id=${playlistId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sharedWith: selectedFriends })
      })
      if (!res.ok) throw new Error('Failed to share')
      toast.success('Playlist shared with friends')
      setSharingPlaylist(null)
      setSelectedFriends([])
      await loadPlaylists()
    } catch (err) {
      toast.error('Failed to share playlist')
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return toast.error('Title is required')
    setCreating(true)
    try {
      const res = await fetch('/api/playlists', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ 
          title: title.trim(), 
          description: description.trim(), 
          isPublic 
        }) 
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      toast.success('Playlist created')
      setTitle('')
      setDescription('')
      setIsPublic(false)
      await loadPlaylists()
    } catch (err) {
      console.error(err)
      toast.error('Failed to create playlist')
    } finally { 
      setCreating(false) 
    }
  }

  if (!loading && !user) {
    return <main className="p-6">Please log in</main>
  }

  return (
    <main className="p-6 max-w-3xl mx-auto">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Create Playlist</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-3">
            <Input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
            <Input placeholder="Description (optional)" value={description} onChange={e => setDescription(e.target.value)} />
            <div className="flex gap-2">
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  checked={isPublic} 
                  onChange={e => setIsPublic(e.target.checked)} 
                /> Public
              </label>
              <Button type="submit" disabled={creating}>
                {creating ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your Playlists</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingPlaylists ? (
            <p>Loading...</p>
          ) : playlists.length === 0 ? (
            <p>No playlists yet.</p>
          ) : (
            <div className="space-y-3">
              {playlists.map(p => (
                <div key={p._id} className="p-3 border rounded">
                  <div className="font-semibold">{p.title}</div>
                  {p.description && (
                    <div className="text-sm text-neutral-500">{p.description}</div>
                  )}
                  <div className="text-xs text-gray-400 mt-1">
                    Created {new Date(p.createdAt).toLocaleDateString()}
                  </div>
                  <div className="mt-2 flex gap-2 flex-wrap">
                    <Button 
                      onClick={() => router.push(`/playlists/${p._id}`)} 
                      size="sm"
                    >
                      Open
                    </Button>
                    <Button 
                      onClick={() => {
                        setSharingPlaylist(p._id)
                        setSelectedFriends(p.sharedWith || [])
                      }}
                      size="sm"
                      variant="outline"
                    >
                      Share
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => {
                        setPlaylistToDelete(p._id)
                        setDeleteDialogOpen(true)
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                  {sharingPlaylist === p._id && (
                    <div className="mt-3 p-3 bg-gray-100 dark:bg-gray-800 rounded">
                      <p className="text-sm font-medium mb-2">Share with friends:</p>
                      {friends.length === 0 ? (
                        <p className="text-sm text-gray-500">No friends yet. Add friends first!</p>
                      ) : (
                        <div className="space-y-2">
                          {friends.map(f => (
                            <label key={f._id} className="flex items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                checked={selectedFriends.includes(f._id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedFriends([...selectedFriends, f._id])
                                  } else {
                                    setSelectedFriends(selectedFriends.filter(id => id !== f._id))
                                  }
                                }}
                              />
                              {f.name || f.email}
                            </label>
                          ))}
                          <div className="flex gap-2 mt-2">
                            <Button size="sm" onClick={() => sharePlaylist(p._id)}>
                              Save
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setSharingPlaylist(null)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Playlist</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this playlist? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={async () => {
                if (!playlistToDelete) return
                const res = await fetch(`/api/playlists?id=${encodeURIComponent(playlistToDelete)}`, { 
                  method: 'DELETE' 
                })
                const data = await res.json()
                if (!res.ok) { 
                  toast.error(data.error || 'Failed to delete')
                  return 
                }
                toast.success('Deleted')
                await loadPlaylists()
                setDeleteDialogOpen(false)
                setPlaylistToDelete(null)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
