"use client"

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { ExternalLink, Globe } from 'lucide-react'

interface LinkPreviewProps {
  url: string
  title?: string
  description?: string
  thumbnail?: string
  children: React.ReactNode
}

export default function LinkPreview({ url, title, description, thumbnail, children }: LinkPreviewProps) {
  const [showPreview, setShowPreview] = useState(false)
  const [previewData, setPreviewData] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const fetchPreview = async () => {
    if (previewData || loading) return
    
    setLoading(true)
    try {
      const res = await fetch(`/api/link-preview?url=${encodeURIComponent(url)}`)
      if (res.ok) {
        const data = await res.json()
        setPreviewData(data)
      }
    } catch (error) {
      console.error('Failed to fetch preview:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleMouseEnter = () => {
    setShowPreview(true)
    fetchPreview()
  }

  const handleMouseLeave = () => {
    setShowPreview(false)
  }

  const preview = previewData || { title, description, thumbnail }

  return (
    <div 
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      
      {showPreview && (
        <Card className="absolute z-50 w-80 p-4 bg-gray-900/95 border-white/10 backdrop-blur-xl shadow-2xl -top-2 left-full ml-4">
          <div className="space-y-3">
            {preview.thumbnail && (
              <img 
                src={preview.thumbnail} 
                alt={preview.title}
                className="w-full h-40 object-cover rounded-lg"
              />
            )}
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-green-400" />
                <span className="text-xs text-gray-400 truncate">
                  {new URL(url).hostname}
                </span>
              </div>
              
              {preview.title && (
                <h3 className="font-semibold text-white line-clamp-2">
                  {preview.title}
                </h3>
              )}
              
              {preview.description && (
                <p className="text-sm text-gray-300 line-clamp-3">
                  {preview.description}
                </p>
              )}
              
              <div className="flex items-center gap-2 pt-2">
                <ExternalLink className="h-3 w-3 text-green-400" />
                <span className="text-xs text-green-400">Click to visit</span>
              </div>
            </div>
            
            {loading && (
              <div className="flex items-center justify-center py-4">
                <div className="w-4 h-4 border-2 border-green-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}