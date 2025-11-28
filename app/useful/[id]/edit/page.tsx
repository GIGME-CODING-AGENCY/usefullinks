"use client"

import React, { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth } from '@/app/auth-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

interface Category {
  name: string
  count: number
}

export default function EditUsefulPage() {
  const params = useParams()
  const id = params?.id as string
  const { user, loading } = useAuth()
  const router = useRouter()
  
  // Form state
  const [item, setItem] = useState<any>(null)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  
  // Validation state
  const [urlError, setUrlError] = useState('')
  const [titleError, setTitleError] = useState('')
  
  // Suggestions state
  const [categories, setCategories] = useState<Category[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)

  useEffect(() => {
    if (id) fetchItem()
    fetchCategories()
  }, [id])

  const fetchItem = async () => {
    const res = await fetch(`/api/useful/${id}`)
    if (!res.ok) {
      toast.error('Failed to load item')
      return
    }
    const data = await res.json()
    setItem(data.item)
    setTitle(data.item.title || '')
    setUrl(data.item.url || '')
    setCategory(data.item.category || '')
    setDescription(data.item.description || '')
  }

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/useful/categories')
      if (res.ok) {
        const data = await res.json()
        setCategories(data.categories)
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }

  const validateUrl = (value: string) => {
    try {
      new URL(value)
      setUrlError('')
      return true
    } catch {
      setUrlError('Please enter a valid URL')
      return false
    }
  }

  const validateTitle = (value: string) => {
    if (!value.trim()) {
      setTitleError('Title is required')
      return false
    }
    if (value.length < 3) {
      setTitleError('Title must be at least 3 characters')
      return false
    }
    setTitleError('')
    return true
  }

  if (!loading && !user) {
    if (typeof window !== 'undefined') router.push('/login')
    return null
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate form
    const isUrlValid = validateUrl(url)
    const isTitleValid = validateTitle(title)
    if (!isUrlValid || !isTitleValid) return
    
    setSaving(true)
    try {
      const res = await fetch('/api/useful', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id, title, url, category, description }),
      })
      if (res.ok) {
        toast.success('Link saved successfully')
        router.push(`/useful/${id}`)
      } else {
        const data = await res.json().catch(() => ({}))
        alert(data.error || 'Failed to update')
      }
    } catch (e) {
      console.error(e)
      alert('Failed to update')
    } finally {
      setSaving(false)
    }
  }

  if (!item) return <p className="p-4">Loading...</p>

  return (
    <main className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Edit Link</h1>
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input value={title} onChange={e => setTitle(e.target.value)} required className="form-input w-full" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">URL</label>
          <input value={url} onChange={e => setUrl(e.target.value)} required type="url" className="form-input w-full" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <input value={category} onChange={e => setCategory(e.target.value)} required className="form-input w-full" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} className="form-input w-full" />
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="btn-primary px-4 py-2 rounded">{saving ? 'Saving...' : 'Save'}</button>
          <button type="button" onClick={() => router.back()} className="btn-secondary px-4 py-2 rounded">Cancel</button>
        </div>
      </form>
    </main>
  )
}
