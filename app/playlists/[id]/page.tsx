"use client"

import React, { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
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
import { useAuth } from '@/app/auth-context'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'

interface PlaylistItem {
  _id: string;
  title: string;
  url: string;
}

interface Playlist {
  _id: string;
  title: string;
  items: PlaylistItem[];
}

export default function PlaylistDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const { user, loading } = useAuth()
  const router = useRouter()
  const [playlist, setPlaylist] = useState<Playlist | null>(null)
  const [loadingPlaylist, setLoadingPlaylist] = useState(true)
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false)
  const [itemToRemove, setItemToRemove] = useState<number | null>(null)

  useEffect(() => {
    if (id) loadPlaylist()
  }, [id])

  const loadPlaylist = async () => {
    setLoadingPlaylist(true)
    try {
      const res = await fetch(`/api/playlists?id=${id}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load playlist')
      setPlaylist(data.playlist)
    } catch (err) {
      console.error(err)
      toast.error('Failed to load playlist')
    } finally {
      setLoadingPlaylist(false)
    }
  }

  const removeItem = async (index: number) => {
    setItemToRemove(index)
    setRemoveDialogOpen(true)
  }
  
  const handleRemoveConfirm = async () => {
    if (!playlist?.items || itemToRemove === null) return

    try {
      const newItems = [...playlist.items]
      newItems.splice(itemToRemove, 1)
      
      const res = await fetch(`/api/playlists`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          items: newItems
        })
      })
      
      if (!res.ok) throw new Error('Failed to remove item')
      
      toast.success('Item removed from playlist')
      await loadPlaylist()
    } catch (error) {
      toast.error('Error removing item')
    } finally {
      setRemoveDialogOpen(false)
      setItemToRemove(null)
    }
  }

  if (loadingPlaylist) {
    return (
      <div className="container py-8">
        <Skeleton className="h-12 w-1/3 mb-6" />
        <div className="grid grid-cols-1 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    )
  }

  if (!user && !loading) {
    return <main className="p-6">Please log in</main>
  }

  if (!playlist && !loadingPlaylist) {
    return (
      <div className="container py-8">
        <h1 className="text-3xl font-bold mb-6">Playlist not found</h1>
        <Button onClick={() => router.push('/playlists')}>Back to Playlists</Button>
      </div>
    )
  }

  return (
    <main className="p-6 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{playlist?.title || 'Playlist'}</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingPlaylist ? <p>Loading...</p> : (
            <div className="space-y-3">
              {(!playlist?.items || playlist.items.length === 0) ? (
                <p>No items in this playlist.</p>
              ) : (
                playlist.items.map((item, idx) => (  
                  <div key={item._id} className="p-2 border rounded flex items-center justify-between">
                    <div>
                      <a href={`/useful/${item._id}`} className="font-semibold">{item.title}</a>
                      <div className="text-sm text-neutral-500">{item.url}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => router.push(`/useful/${item._id}`)}>Open</Button>
                      <Button variant="destructive" onClick={() => removeItem(idx)}>Remove</Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>
      
      <AlertDialog open={removeDialogOpen} onOpenChange={setRemoveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Item</AlertDialogTitle>
            <AlertDialogDescription>
              Remove this item from the playlist?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveConfirm}>
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
