"use client"

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function UserProfilePage() {
  const params = useParams()
  const userId = params?.userId as string
  const [user, setUser] = useState<any>(null)
  const [banner, setBanner] = useState<any>(null)
  const [usefulLinks, setUsefulLinks] = useState<any[]>([])
  const [bannerForm, setBannerForm] = useState<any>({
    title: '',
    subtitle: '',
    ctaLabel: '',
    ctaHref: '',
    imageUrl: '',
    color: 'indigo',
  })

  useEffect(() => {
    if (!userId) return
    const fetchData = async () => {
      try {
        const [userRes, bannerRes, usefulLinksRes] = await Promise.all([
          axios.get(`/api/users/${userId}`),
          axios.get(`/api/banners?userId=${userId}`),
          axios.get(`/api/useful?userId=${userId}`),
        ])
        setUser(userRes.data.user)
        setBanner(bannerRes.data.banner)
        setUsefulLinks(usefulLinksRes.data.items || [])
        if (bannerRes.data.banner) setBannerForm(bannerRes.data.banner)
      } catch (error) {
        console.error('Failed to fetch user data', error)
      }
    }
    fetchData()
  }, [userId])

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBannerForm({ ...bannerForm, [e.target.name]: e.target.value })
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await axios.post('/api/banners', { ...bannerForm, userId })
      setBanner(res.data.banner)
      alert('Banner saved')
    } catch (error) {
      console.error('Failed to save banner', error)
      alert('Failed to save banner')
    }
  }

  const handleDeleteBanner = async () => {
    if (!banner) return
    try {
      await axios.delete(`/api/banners?id=${banner._id}`)
      setBanner(null)
      setBannerForm({ title: '', subtitle: '', ctaLabel: '', ctaHref: '', imageUrl: '', color: 'indigo' })
      alert('Banner deleted')
    } catch (error) {
      console.error('Failed to delete banner', error)
      alert('Failed to delete banner')
    }
  }

  if (!user) return <div className="p-4">Loading...</div>

  return (
    <div className="container mx-auto p-4">
      {banner && (
        <div className={`rounded-lg mb-8 p-6`} style={{ backgroundColor: banner.color || '#3b82f6', color: '#fff' }}>
          <h1 className="text-3xl font-bold">{banner.title}</h1>
          {banner.subtitle && <p className="mt-2">{banner.subtitle}</p>}
          {banner.ctaLabel && banner.ctaHref && (
            <a href={banner.ctaHref} className="mt-4 inline-block bg-white text-black font-bold py-2 px-4 rounded">
              {banner.ctaLabel}
            </a>
          )}
        </div>
      )}

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Manage Your Banner</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <Input name="title" value={bannerForm.title} onChange={handleFormChange} placeholder="Title" />
            <Input name="subtitle" value={bannerForm.subtitle} onChange={handleFormChange} placeholder="Subtitle" />
            <Input name="ctaLabel" value={bannerForm.ctaLabel} onChange={handleFormChange} placeholder="CTA Label" />
            <Input name="ctaHref" value={bannerForm.ctaHref} onChange={handleFormChange} placeholder="CTA Href" />
            <Input name="imageUrl" value={bannerForm.imageUrl} onChange={handleFormChange} placeholder="Image URL" />
            <div className="flex items-center space-x-4">
              <Button type="submit">Save Banner</Button>
              {banner && <Button variant="destructive" onClick={handleDeleteBanner}>Delete Banner</Button>}
            </div>
          </form>
        </CardContent>
      </Card>

      <h2 className="text-2xl font-bold mb-4">Useful Links</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {usefulLinks.map((link) => (
          <Card key={link._id}>
            <CardHeader>
              <CardTitle>{link.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{link.description}</p>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                Go to link
              </a>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}