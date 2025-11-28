"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useParams } from 'next/navigation'
import { useAuth } from '@/app/auth-context'

export default function UsefulDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const { user } = useAuth()
  const [item, setItem] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [likes, setLikes] = useState(0)
  const [isLiked, setIsLiked] = useState(false)

  useEffect(() => {
    if (id) fetchItem()
  }, [id])

  const fetchItem = async () => {
    const res = await fetch(`/api/useful/${id}`)
    if (!res.ok) return
    const data = await res.json()
    setItem(data.item)
    setLikes(data.item.likes || 0)
    fetchComments()
    if (user) fetchLikeStatus()
  }

  const fetchComments = async () => {
    const res = await fetch(`/api/useful/${id}/comments`)
    if (!res.ok) return
    const data = await res.json()
    setComments(data)
  }

  const fetchLikeStatus = async () => {
    const res = await fetch(`/api/useful/${id}/like-status`)
    if (!res.ok) return
    const data = await res.json()
    setIsLiked(data.isLiked)
  }

  const toggleLike = async () => {
    const res = await fetch(`/api/useful/${id}/like`, { method: 'POST', credentials: 'include' })
    if (!res.ok) return
    const data = await res.json()
    setLikes(data.likes)
    setIsLiked(!isLiked)
  }

  if (!item) return <p className="p-4">Loading...</p>

  return (
    <main className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold">{item.title}</h1>
      <p className="text-sm text-muted">{item.category}</p>
      <p className="mt-2">{item.description}</p>
      <a href={item.url} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">Open link</a>
      <div className="mt-4 flex items-center gap-2">
        <button onClick={toggleLike} className="btn-primary px-3 py-1 rounded">{isLiked ? 'Unlike' : 'Like'} ({likes})</button>
      </div>

      <section className="mt-6">
        <h2 className="font-semibold">Comments</h2>
        <div className="space-y-3 mt-3">
          {comments.map(c => (
            <div key={c._id} className="p-2 border rounded">
              <div className="font-semibold">{c.user?.name || c.user?.email}</div>
              <div className="text-sm text-muted">{c.comment || c.text}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
