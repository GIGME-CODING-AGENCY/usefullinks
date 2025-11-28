"use client"

import { useState, useEffect } from 'react'
import { useAuth } from '@/app/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Plus, Folder, Globe, Lock, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface Collection {
  _id?: string
  name: string
  description?: string
  isPublic: boolean
  items: string[]
  createdAt: Date
}

export default function CollectionManager() {
  const { user } = useAuth()
  const [collections, setCollections] = useState<Collection[]>([])
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [newCollection, setNewCollection] = useState({
    name: '',
    description: '',
    isPublic: false
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      fetchCollections()
    }
  }, [user])

  const fetchCollections = async () => {
    try {
      const res = await fetch('/api/collections')
      if (res.ok) {
        const data = await res.json()
        setCollections(data.collections)
      }
    } catch (error) {
      console.error('Failed to fetch collections:', error)
    }
  }

  const createCollection = async () => {
    if (!newCollection.name.trim()) {
      toast.error('Collection name is required')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCollection)
      })

      if (res.ok) {
        const data = await res.json()
        setCollections(prev => [...prev, data.collection])
        setNewCollection({ name: '', description: '', isPublic: false })
        setShowCreateDialog(false)
        toast.success('Collection created successfully')
      }
    } catch (error) {
      toast.error('Failed to create collection')
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
          My Collections
        </h2>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-green-500 to-blue-500">
              <Plus className="h-4 w-4 mr-2" />
              New Collection
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gray-900/95 border-white/10 backdrop-blur-xl">
            <DialogHeader>
              <DialogTitle className="text-white">Create New Collection</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-white font-medium mb-2 block">Name</label>
                <Input
                  placeholder="Collection name"
                  value={newCollection.name}
                  onChange={(e) => setNewCollection(prev => ({ ...prev, name: e.target.value }))}
                  className="bg-gray-800/50 border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-white font-medium mb-2 block">Description</label>
                <Textarea
                  placeholder="Optional description"
                  value={newCollection.description}
                  onChange={(e) => setNewCollection(prev => ({ ...prev, description: e.target.value }))}
                  className="bg-gray-800/50 border-white/10 text-white"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={newCollection.isPublic}
                  onChange={(e) => setNewCollection(prev => ({ ...prev, isPublic: e.target.checked }))}
                  className="rounded"
                />
                <label htmlFor="isPublic" className="text-white">Make this collection public</label>
              </div>
              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={createCollection} disabled={loading}>
                  {loading ? 'Creating...' : 'Create Collection'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {collections.map((collection, index) => (
          <Card key={collection._id || index} className="p-4 bg-gray-900/60 border-white/10 backdrop-blur-xl hover:bg-gray-900/80 transition-colors">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Folder className="h-5 w-5 text-green-400" />
                  <h3 className="font-semibold text-white">{collection.name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  {collection.isPublic ? (
                    <Globe className="h-4 w-4 text-blue-400" />
                  ) : (
                    <Lock className="h-4 w-4 text-gray-400" />
                  )}
                </div>
              </div>
              
              {collection.description && (
                <p className="text-sm text-gray-300">{collection.description}</p>
              )}
              
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="bg-gray-800/50 text-gray-300">
                  {collection.items.length} links
                </Badge>
                <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
        
        {collections.length === 0 && (
          <div className="col-span-full text-center py-8">
            <Folder className="h-12 w-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400">No collections yet. Create your first collection to organize your links.</p>
          </div>
        )}
      </div>
    </div>
  )
}