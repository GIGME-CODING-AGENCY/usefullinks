"use client"

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/auth-context'
import { toast } from 'sonner'

export default function NewUsefulPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState('general')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && !user) {
    if (typeof window !== 'undefined') router.push('/login')
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('/api/useful', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title, url, category, description }),
      })
      if (res.ok) {
        router.push('/')
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || 'Failed to create item')
      }
    } catch (e) {
      console.error(e)
      toast.error('Failed to create item')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Create Useful Link</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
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
        <div>
          <button type="submit" disabled={submitting} className="btn-primary px-4 py-2 rounded">
            {submitting ? 'Creating...' : 'Create'}
          </button>
        </div>
      </form>
    </main>
  )
}
