'use client'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../auth-context'
import ImageModal from '@/components/ImageModal'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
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
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'

interface UsefulItem {
  _id: string
  title: string
  url: string
  category: string
  description?: string
}

interface FileInfo {
  name: string
  path: string
  size: number
  modified: string
  type: 'intermediate' | 'progress' | 'regular' | 'old'
  age: string
  folder: 'downloads' | 'progress'
}

export default function AdminDashboard() {
  const { user, loading } = useAuth()

  const [items, setItems] = useState<UsefulItem[]>([])
  const [loadingItems, setLoadingItems] = useState(true)
  // New: categories derived from items
  const [categories, setCategories] = useState<string[]>([])

  // Create/edit form state (category via select or custom input)
  const [form, setForm] = useState<{ id?: string; title: string; url: string; categorySelect: string; customCategory: string; description: string }>({ title: '', url: '', categorySelect: '', customCategory: '', description: '' })
  const [saving, setSaving] = useState(false)

  // Banners state
  type Banner = { _id: string; title: string; subtitle?: string; ctaLabel?: string; ctaHref?: string; imageUrl?: string; color?: string; placement?: string; active: boolean; order: number }
  const [banners, setBanners] = useState<Banner[]>([])
  const [loadingBanners, setLoadingBanners] = useState(true)
  const [bannerForm, setBannerForm] = useState<Partial<Banner>>({ title: '', subtitle: '', ctaLabel: '', ctaHref: '', imageUrl: '', color: 'indigo', placement: 'home', active: true, order: 0 })
  const [bannerSaving, setBannerSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)

  // Image modal state
  const [modalImage, setModalImage] = useState<{ url: string; alt: string } | null>(null)

  // File browser state
  const [fileDialogOpen, setFileDialogOpen] = useState(false)
  const [files, setFiles] = useState<FileInfo[]>([])
  const [loadingFiles, setLoadingFiles] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set())
  const [deletingFiles, setDeletingFiles] = useState(false)

  // Cloudinary usage state
  const [cloudinaryUsage, setCloudinaryUsage] = useState<any>(null)
  const [loadingUsage, setLoadingUsage] = useState(false)
  
  // Delete confirmation dialogs
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteAction, setDeleteAction] = useState<{ type: 'user' | 'item' | 'banner', id: string, title: string } | null>(null)

  // Load Cloudinary usage
  const loadCloudinaryUsage = async () => {
    try {
      setLoadingUsage(true)
      const response = await fetch('/api/admin/cloudinary-usage')
      const data = await response.json()
      
      console.log('Cloudinary usage response:', data) // Debug log
      
      if (data.success) {
        setCloudinaryUsage(data.usage)
      } else {
        console.error('Failed to load Cloudinary usage:', data.error)
      }
    } catch (error) {
      console.error('Failed to load Cloudinary usage:', error)
    } finally {
      setLoadingUsage(false)
    }
  }

  // File browser functions
  const loadFiles = async () => {
    setLoadingFiles(true)
    try {
      const response = await fetch('/api/list-files')
      const data = await response.json()
      
      if (data.success) {
        setFiles(data.files)
        console.log('Files loaded:', data.summary)
      } else {
        toast.error(`Failed to load files: ${data.error}`)
      }
    } catch (error) {
      console.error('File loading error:', error)
      toast.error('Failed to load files - check console for details')
    } finally {
      setLoadingFiles(false)
    }
  }

  const openFileDialog = () => {
    setFileDialogOpen(true)
    loadFiles()
  }

  const toggleFileSelection = (filePath: string) => {
    const newSelection = new Set(selectedFiles)
    if (newSelection.has(filePath)) {
      newSelection.delete(filePath)
    } else {
      newSelection.add(filePath)
    }
    setSelectedFiles(newSelection)
  }

  const selectAllFiles = (type?: string) => {
    if (type) {
      const typeFiles = files.filter(f => f.type === type).map(f => f.path)
      const newSelection = new Set<string>()
      selectedFiles.forEach(path => newSelection.add(path))
      typeFiles.forEach(path => newSelection.add(path))
      setSelectedFiles(newSelection)
    } else {
      setSelectedFiles(new Set(files.map(f => f.path)))
    }
  }

  const clearSelection = () => {
    setSelectedFiles(new Set())
  }

  const deleteSelectedFiles = async () => {
    if (selectedFiles.size === 0) {
      toast.error('No files selected')
      return
    }

    setDeletingFiles(true)
    try {
      const response = await fetch('/api/delete-files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filePaths: Array.from(selectedFiles)
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        toast.success(data.message)
        setSelectedFiles(new Set())
        loadFiles() // Refresh the file list
      } else {
        toast.error(`Failed to delete files: ${data.error}`)
        console.error('Delete failed:', data)
      }
    } catch (error) {
      console.error('Delete error:', error)
      toast.error('Failed to delete files - check console for details')
    } finally {
      setDeletingFiles(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileTypeColor = (type: string) => {
    switch (type) {
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'old': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    }
  }

  // Load usage on component mount
  useEffect(() => {
    if (user && (user as any).isAdmin) {
      loadCloudinaryUsage()
    }
  }, [user])

  // Admin stats & users
  const [stats, setStats] = useState<any>(null)
  const [loadingStatsLocal, setLoadingStatsLocal] = useState(false)
  const [usersList, setUsersList] = useState<any[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)

  const loadStats = async () => {
    try {
      setLoadingStatsLocal(true)
      const res = await fetch('/api/admin/stats')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load stats')
      setStats(data)
    } catch (err: any) {
      console.error('Failed to load stats', err)
      toast.error('Failed to load stats')
    } finally {
      setLoadingStatsLocal(false)
    }
  }

  const loadUsers = async (page = 1) => {
    try {
      setLoadingUsers(true)
      const res = await fetch(`/api/admin/users?page=${page}&limit=100`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load users')
      setUsersList(data.users || [])
    } catch (err: any) {
      console.error('Failed to load users', err)
      toast.error('Failed to load users')
    } finally {
      setLoadingUsers(false)
    }
  }

  const toggleAdmin = async (id: string, makeAdmin: boolean) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, update: { isAdmin: makeAdmin } })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update')
      toast.success('User updated')
      await loadUsers()
      await loadStats()
    } catch (err: any) {
      console.error('Failed to toggle admin', err)
      toast.error('Failed to update user')
    }
  }

  const toggleSupport = async (id: string, makeSupport: boolean) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, update: { isSupport: makeSupport } })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update')
      toast.success('Support role updated')
      await loadUsers()
      await loadStats()
    } catch (err: any) {
      console.error('Failed to toggle support', err)
      toast.error('Failed to update user')
    }
  }

  const removeUser = async (id: string) => {
    setDeleteAction({ type: 'user', id, title: 'Delete this user and their content? This is irreversible.' })
    setDeleteDialogOpen(true)
  }
  
  const handleDeleteConfirm = async () => {
    if (!deleteAction) return
    
    try {
      if (deleteAction.type === 'user') {
        const res = await fetch(`/api/admin/users?id=${encodeURIComponent(deleteAction.id)}`, { method: 'DELETE' })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to delete')
        toast.success('User deleted')
        await loadUsers()
        await loadStats()
      } else if (deleteAction.type === 'item') {
        const res = await fetch(`/api/useful?id=${encodeURIComponent(deleteAction.id)}`, { method: 'DELETE' })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to delete')
        toast.success('Deleted')
        await loadItems()
      } else if (deleteAction.type === 'banner') {
        const res = await fetch(`/api/banners?id=${encodeURIComponent(deleteAction.id)}`, { method: 'DELETE' })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to delete banner')
        toast.success('Deleted')
        await loadBanners()
      }
    } catch (e: any) {
      toast.error(String(e?.message || e))
    } finally {
      setDeleteDialogOpen(false)
      setDeleteAction(null)
    }
  }

  // Load admin data on mount
  useEffect(() => {
    if (user && (user as any).isAdmin) {
      loadStats()
      loadUsers()
    }
  }, [user])

  const resetForm = () => setForm({ title: '', url: '', categorySelect: '', customCategory: '', description: '' })

  const buildCategories = (list: UsefulItem[]) => {
    const set = new Set<string>()
    for (const it of list) {
      const c = (it.category || '').trim()
      if (c) set.add(c)
    }
    const arr = Array.from(set).sort((a, b) => a.localeCompare(b))
    setCategories(arr)
    // If editing/creating and nothing selected yet, default to first category
    setForm(prev => {
      // Keep current choice if already set or if using custom
      if (prev.categorySelect || prev.customCategory) return prev
      if (arr.length > 0) return { ...prev, categorySelect: arr[0] }
      // No categories yet, default to custom mode
      return { ...prev, categorySelect: '__custom__' }
    })
  }

  const loadItems = async () => {
    setLoadingItems(true)
    try {
      const res = await fetch('/api/useful', { cache: 'no-store' })
      const data = await res.json()
      if (Array.isArray(data.items)) {
        setItems(data.items)
        buildCategories(data.items)
      }
    } catch (e) {
      toast.error('Failed to load items')
    } finally {
      setLoadingItems(false)
    }
  }

  const loadBanners = async () => {
    setLoadingBanners(true)
    try {
      const res = await fetch('/api/banners?includeInactive=true', { cache: 'no-store' })
      const data = await res.json()
      if (Array.isArray(data.banners)) setBanners(data.banners)
    } catch {
      toast.error('Failed to load banners')
    } finally {
      setLoadingBanners(false)
    }
  }

  useEffect(() => { loadItems(); loadBanners() }, [])

  const resolveCategory = () => {
    return form.categorySelect === '__custom__' ? form.customCategory.trim() : form.categorySelect.trim()
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const category = resolveCategory()
    if (!form.title.trim() || !form.url.trim() || !category) {
      toast.error('Title, URL and Category are required')
      return
    }
    setSaving(true)
    try {
      if (form.id) {
        // update
        const res = await fetch('/api/useful', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: form.id, title: form.title.trim(), url: form.url.trim(), category, description: form.description.trim() })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to update')
        toast.success('Item updated')
      } else {
        // create
        const res = await fetch('/api/useful', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: form.title.trim(), url: form.url.trim(), category, description: form.description.trim() })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to create')
        toast.success('Item created')
      }
      resetForm()
      await loadItems()
    } catch (e: any) {
      toast.error(String(e?.message || e))
    } finally {
      setSaving(false)
    }
  }

  const onEdit = (item: UsefulItem) => {
    const inList = categories.includes(item.category)
    setForm({ id: item._id, title: item.title, url: item.url, categorySelect: inList ? item.category : '__custom__', customCategory: inList ? '' : item.category, description: item.description || '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onDelete = async (id: string) => {
    setDeleteAction({ type: 'item', id, title: 'Delete this item?' })
    setDeleteDialogOpen(true)
  }

  // Banner handlers
  const submitBanner = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bannerForm.title) { toast.error('Banner title is required'); return }
    setBannerSaving(true)
    try {
      if (bannerForm._id) {
        // For updates, send id instead of _id
        const { _id, ...formData } = bannerForm
        console.log('Sending banner update:', { id: _id, ...formData }) // Debug log
        const res = await fetch('/api/banners', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: _id, ...formData }) })
        const data = await res.json()
        console.log('Banner update response:', data) // Debug log
        if (!res.ok) throw new Error(data.error || 'Failed to update banner')
        toast.success('Banner updated')
        // Keep the form populated with updated data instead of resetting
        if (data.banner) {
          setBannerForm(data.banner)
        }
      } else {
        const res = await fetch('/api/banners', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bannerForm) })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to create banner')
        toast.success('Banner created')
        // Only reset form after creating a new banner
        setBannerForm({ title: '', subtitle: '', ctaLabel: '', ctaHref: '', imageUrl: '', color: 'indigo', placement: 'home', active: true, order: 0 })
      }
      await loadBanners()
    } catch (e: any) {
      toast.error(String(e?.message || e))
    } finally {
      setBannerSaving(false)
    }
  }

  const editBanner = (b: Banner) => {
    setBannerForm(prev => {
      // If we're already editing this banner and have a newer imageUrl, keep it
      if (prev._id === b._id && prev.imageUrl && prev.imageUrl !== b.imageUrl) {
        return { ...b, imageUrl: prev.imageUrl }
      }
      return b
    })
  }

  const handleImageUpload = async (file: File) => {
    if (!file) return
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return
    }
    
    // Validate file size (5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      toast.error('Image must be less than 5MB')
      return
    }

    setUploadingImage(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      // Update the form with the uploaded image URL
      setBannerForm(prev => ({ ...prev, imageUrl: data.url }))
      toast.success('Image uploaded successfully!')
      
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload image')
    } finally {
      setUploadingImage(false)
    }
  }

  const deleteBanner = async (id: string) => {
    setDeleteAction({ type: 'banner', id, title: 'Delete this banner?' })
    setDeleteDialogOpen(true)
  }

  const moveBanner = async (id: string, delta: number) => {
    const b = banners.find(x => x._id === id)
    if (!b) return
    try {
      const res = await fetch('/api/banners', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, order: (b.order || 0) + delta }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to reorder')
      await loadBanners()
    } catch (e: any) {
      toast.error(String(e?.message || e))
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6"><p>Loading...</p></main>
    )
  }
  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6"><p>Please log in</p></main>
    )
  }
  if (!(user as any).isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6"><p>Forbidden: Admins only</p></main>
    )
  }

  return (
    <main className="flex min-h-screen flex-col items-center p-6">
      <div className="w-full max-w-4xl">
        <h1 className="text-3xl font-bold mb-1">Admin Dashboard</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4">Manage the "Things you may find useful" section and site banners.</p>
        
        {/* Admin Navigation */}
        <div className="flex gap-3 mb-6">
          <a 
            href="/admin/manage-credits" 
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Manage User Credits
          </a>
          <a 
            href="/admin/make-admin" 
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Manage Admins
          </a>
          <a 
            href="/admin/watermark-settings" 
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Watermark Settings
          </a>
          <a 
            href="/admin/app-settings" 
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            App Settings
          </a>
          <a 
            href="/admin/cloudinary-videos" 
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Cloudinary Videos
          </a>
          <a 
            href="/admin/video-downloads" 
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Video Downloads
          </a>
          <a 
            href="/admin/users" 
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            User Management
          </a>
          <Dialog open={fileDialogOpen} onOpenChange={setFileDialogOpen}>
            <DialogTrigger asChild>
              <button 
                onClick={openFileDialog}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
              >
                Browse Files
              </button>
            </DialogTrigger>
          </Dialog>
        </div>

        {/* Cloudinary Usage Summary */}
        {cloudinaryUsage && cloudinaryUsage.storage && (
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 bg-white dark:bg-neutral-900 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Cloudinary Storage</h2>
              <button
                onClick={loadCloudinaryUsage}
                disabled={loadingUsage}
                className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded transition-colors"
              >
                {loadingUsage ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{(cloudinaryUsage.storage?.used_percent || 0).toFixed(1)}%</div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400">Storage Used</div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-1">
                  <div 
                    className={`h-1.5 rounded-full transition-all ${
                      (cloudinaryUsage.storage?.used_percent || 0) > 80 ? 'bg-red-500' : 
                      (cloudinaryUsage.storage?.used_percent || 0) > 60 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(cloudinaryUsage.storage?.used_percent || 0, 100)}%` }}
                  />
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{(cloudinaryUsage.bandwidth?.used_percent || 0).toFixed(1)}%</div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400">Bandwidth</div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-1">
                  <div 
                    className={`h-1.5 rounded-full transition-all ${
                      (cloudinaryUsage.bandwidth?.used_percent || 0) > 80 ? 'bg-red-500' : 
                      (cloudinaryUsage.bandwidth?.used_percent || 0) > 60 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(cloudinaryUsage.bandwidth?.used_percent || 0, 100)}%` }}
                  />
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{(cloudinaryUsage.transformations?.used_percent || 0).toFixed(1)}%</div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400">Transforms</div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-1">
                  <div 
                    className={`h-1.5 rounded-full transition-all ${
                      (cloudinaryUsage.transformations?.used_percent || 0) > 80 ? 'bg-red-500' : 
                      (cloudinaryUsage.transformations?.used_percent || 0) > 60 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(cloudinaryUsage.transformations?.used_percent || 0, 100)}%` }}
                  />
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-bold text-orange-600">{cloudinaryUsage.plan || 'Free'}</div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400">Plan</div>
                <div className="text-xs mt-1 text-neutral-500">{(cloudinaryUsage.credits || 0).toLocaleString()} credits</div>
              </div>
            </div>

            {((cloudinaryUsage.storage?.used_percent || 0) > 85 || (cloudinaryUsage.bandwidth?.used_percent || 0) > 85) && (
              <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-600 dark:text-red-400 text-xs">
                ⚠️ High usage detected. Consider managing storage or upgrading your plan.
              </div>
            )}
          </div>
        )}

        {/* Cloudinary Usage Error State */}
        {!cloudinaryUsage && !loadingUsage && (
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 bg-white dark:bg-neutral-900 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Cloudinary Storage</h2>
              <button
                onClick={loadCloudinaryUsage}
                className="text-xs px-3 py-1 bg-blue-100 hover:bg-blue-200 dark:bg-blue-800 dark:hover:bg-blue-700 rounded transition-colors"
              >
                Load Usage
              </button>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">Click "Load Usage" to view Cloudinary storage statistics.</p>
          </div>
        )}

        {/* Banner form */}
        <form onSubmit={submitBanner} className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 bg-white dark:bg-neutral-900 mb-6">
          <h2 className="text-lg font-semibold mb-3">{bannerForm._id ? 'Edit Banner' : 'Add Banner'}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Title</label>
              <input className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" value={bannerForm.title || ''} onChange={e => setBannerForm({ ...bannerForm, title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm mb-1">Subtitle</label>
              <input className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" value={bannerForm.subtitle || ''} onChange={e => setBannerForm({ ...bannerForm, subtitle: e.target.value })} />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3 mt-3">
            <div>
              <label className="block text-sm mb-1">CTA Label</label>
              <input className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" value={bannerForm.ctaLabel || ''} onChange={e => setBannerForm({ ...bannerForm, ctaLabel: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm mb-1">CTA Href</label>
              <input className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" value={bannerForm.ctaHref || ''} onChange={e => setBannerForm({ ...bannerForm, ctaHref: e.target.value })} />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-sm mb-1">Image</label>
              <div className="space-y-3">
                {/* Image preview */}
                {bannerForm.imageUrl && (
                  <div className="flex items-center gap-3">
                    <img 
                      src={bannerForm.imageUrl} 
                      alt="Banner preview"
                      className="w-16 h-16 rounded-lg object-cover border"
                    />
                    <button 
                      type="button"
                      onClick={() => setBannerForm({ ...bannerForm, imageUrl: '' })}
                      className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Remove
                    </button>
                  </div>
                )}
                
                {/* Upload button */}
                <div className="flex gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleImageUpload(file)
                    }}
                    className="hidden"
                    id="imageUpload"
                  />
                  <label
                    htmlFor="imageUpload"
                    className={`px-4 py-2 rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 text-sm cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800 ${uploadingImage ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {uploadingImage ? 'Uploading...' : 'Upload Image'}
                  </label>
                  <span className="text-xs text-neutral-500 self-center">or</span>
                </div>
                
                {/* URL input */}
                <input 
                  className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" 
                  placeholder="Enter image URL directly..." 
                  value={bannerForm.imageUrl || ''} 
                  onChange={e => setBannerForm({ ...bannerForm, imageUrl: e.target.value })} 
                />
              </div>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3 mt-3">
            <div>
              <label className="block text-sm mb-1">Color</label>
              <select className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" value={bannerForm.color || 'indigo'} onChange={e => setBannerForm({ ...bannerForm, color: e.target.value })}>
                <option value="indigo">Indigo</option>
                <option value="blue">Blue</option>
                <option value="amber">Amber</option>
                <option value="emerald">Emerald</option>
                <option value="neutral">Neutral</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Placement</label>
              <select className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" value={bannerForm.placement || 'home'} onChange={e => setBannerForm({ ...bannerForm, placement: e.target.value })}>
                <option value="home">Home</option>
                <option value="useful">Useful</option>
                <option value="global">Global</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Order</label>
              <input type="number" className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" value={bannerForm.order ?? 0} onChange={e => setBannerForm({ ...bannerForm, order: Number(e.target.value) })} />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!bannerForm.active} onChange={e => setBannerForm({ ...bannerForm, active: e.target.checked })} /> Active
            </label>
            {bannerForm._id && (
              <button type="button" onClick={() => setBannerForm({ title: '', subtitle: '', ctaLabel: '', ctaHref: '', imageUrl: '', color: 'indigo', placement: 'home', active: true, order: 0 })} className="px-3 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-sm">Cancel</button>
            )}
            <button type="submit" disabled={bannerSaving} className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-neutral-400">{bannerSaving ? 'Saving...' : bannerForm._id ? 'Update Banner' : 'Create Banner'}</button>
          </div>
        </form>

        {/* Admin Stats & Users */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 bg-white dark:bg-neutral-900 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Site Metrics</h2>
            <div className="flex gap-2">
              <button onClick={loadStats} className="px-3 py-1.5 rounded-md border text-sm">Refresh</button>
              <button onClick={() => loadUsers()} className="px-3 py-1.5 rounded-md border text-sm">Refresh Users</button>
            </div>
          </div>
          {loadingStatsLocal ? (
            <p className="text-sm text-neutral-500">Loading stats...</p>
          ) : stats ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-3">
              <div>
                <div className="text-2xl font-bold">{stats.totalUsers ?? 0}</div>
                <div className="text-xs text-neutral-500">Total Users</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalLinks ?? 0}</div>
                <div className="text-xs text-neutral-500">Total Links</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.newUsers ?? 0}</div>
                <div className="text-xs text-neutral-500">New Users (30d)</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.averageLinksPerUser ?? 0}</div>
                <div className="text-xs text-neutral-500">Avg Links / User</div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-neutral-500">No metrics available.</p>
          )}

          <div className="mt-4">
            <h3 className="text-sm font-medium mb-2">User Management</h3>
            {loadingUsers ? (
              <p className="text-sm text-neutral-500">Loading users...</p>
            ) : usersList.length === 0 ? (
              <p className="text-sm text-neutral-500">No users found.</p>
            ) : (
              <div className="overflow-auto">
                <table className="w-full text-sm table-auto">
                  <thead>
                    <tr className="text-left">
                      <th className="p-2">Name</th>
                      <th className="p-2">Email</th>
                      <th className="p-2">Admin</th>
                      <th className="p-2">Support</th>
                      <th className="p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map(u => (
                      <tr key={u._id} className="border-t">
                        <td className="p-2">{u.name || '-'}</td>
                        <td className="p-2 break-words">{u.email}</td>
                        <td className="p-2">{String(!!u.isAdmin)}</td>
                        <td className="p-2">{String(!!u.isSupport)}</td>
                        <td className="p-2">
                          <div className="flex gap-2 flex-wrap">
                            <button onClick={() => toggleAdmin(u._id, !u.isAdmin)} className="px-2 py-1 rounded-md bg-amber-500 text-white text-xs">{u.isAdmin ? 'Revoke Admin' : 'Make Admin'}</button>
                            <button onClick={() => toggleSupport(u._id, !u.isSupport)} className="px-2 py-1 rounded-md bg-blue-500 text-white text-xs">{u.isSupport ? 'Revoke Support' : 'Make Support'}</button>
                            <button onClick={() => removeUser(u._id)} className="px-2 py-1 rounded-md bg-red-600 text-white text-xs">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Banners list */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 bg-white dark:bg-neutral-900 mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Banners</h2>
            <button onClick={loadBanners} className="px-3 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-sm">Refresh</button>
          </div>
          {loadingBanners ? (
            <p className="text-sm text-neutral-500">Loading...</p>
          ) : banners.length === 0 ? (
            <p className="text-sm text-neutral-500">No banners yet.</p>
          ) : (
            <div className="space-y-3">
              {banners.map(b => (
                <div key={b._id} className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-3">
                  {/* Banner image - full width at top */}
                  {b.imageUrl && (
                    <div className="mb-3">
                      <img 
                        src={b.imageUrl} 
                        alt={b.title}
                        className="w-full h-32 rounded-lg object-contain bg-neutral-100 dark:bg-neutral-800 cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => setModalImage({ url: b.imageUrl!, alt: b.title })}
                      />
                    </div>
                  )}
                  
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-neutral-500">{b.placement}</div>
                      <div className="font-semibold">{b.title}</div>
                      {b.subtitle && <div className="text-xs text-neutral-600 dark:text-neutral-400">{b.subtitle}</div>}
                      {b.ctaHref && <a href={b.ctaHref} className="text-blue-600 text-xs underline break-all" target="_blank" rel="noopener">{b.ctaLabel || b.ctaHref}</a>}
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => moveBanner(b._id, -1)} className="px-2 py-1 rounded-md border text-xs">Up</button>
                      <button onClick={() => moveBanner(b._id, +1)} className="px-2 py-1 rounded-md border text-xs">Down</button>
                      <button onClick={() => editBanner(b)} className="px-2 py-1 rounded-md bg-amber-500 text-white text-xs">Edit</button>
                      <button onClick={() => deleteBanner(b._id)} className="px-2 py-1 rounded-md bg-red-600 text-white text-xs">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Create/Edit form for Useful Items */}
        <form onSubmit={onSubmit} className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 bg-white dark:bg-neutral-900 mb-6">
          <h2 className="text-lg font-semibold mb-3">{form.id ? 'Edit Item' : 'Add New Item'}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Title</label>
              <input className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm mb-1">Category</label>
              <div className="flex flex-col gap-2">
                <select
                  className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800"
                  value={form.categorySelect}
                  onChange={(e) => setForm({ ...form, categorySelect: e.target.value })}
                >
                  {/* Placeholder */}
                  <option value="">Select category</option>
                  {/* Existing categories */}
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  {/* Custom option */}
                  <option value="__custom__">+ Add custom…</option>
                </select>
                {(form.categorySelect === '__custom__' || (categories.length === 0 && !form.categorySelect)) && (
                  <input
                    type="text"
                    placeholder="Enter custom category"
                    value={form.customCategory}
                    onChange={e => setForm({ ...form, customCategory: e.target.value, categorySelect: '__custom__' })}
                    className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800"
                  />
                )}
              </div>
            </div>
          </div>
          <div className="mt-3">
            <label className="block text-sm mb-1">URL</label>
            <input className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} />
          </div>
          <div className="mt-3">
            <label className="block text-sm mb-1">Description (optional)</label>
            <textarea className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="mt-4 flex items-center gap-2">
            {form.id && (
              <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700">Cancel</button>
            )}
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-neutral-400">{saving ? 'Saving...' : form.id ? 'Update' : 'Create'}</button>
          </div>
        </form>

        {/* Items list */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 bg-white dark:bg-neutral-900">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Useful Items</h2>
            <button onClick={loadItems} className="px-3 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-sm">Refresh</button>
          </div>
          {loadingItems ? (
            <p className="text-sm text-neutral-500">Loading...</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-neutral-500">No items yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {items.map(it => (
                <div key={it._id} className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-3">
                  <div className="text-xs uppercase tracking-wide text-neutral-500">{it.category}</div>
                  <div className="font-semibold">{it.title}</div>
                  <a href={it.url} target="_blank" rel="noopener" className="text-blue-600 text-xs underline break-all">{it.url}</a>
                  {it.description && <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">{it.description}</div>}
                  <div className="mt-2 flex items-center gap-2">
                    <button onClick={() => onEdit(it)} className="px-3 py-1.5 rounded-md bg-amber-500 text-white text-xs">Edit</button>
                    <button onClick={() => onDelete(it._id)} className="px-3 py-1.5 rounded-md bg-red-600 text-white text-xs">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Image Modal */}
        <ImageModal
          isOpen={!!modalImage}
          onClose={() => setModalImage(null)}
          src={modalImage?.url || ''}
          alt={modalImage?.alt || ''}
        />

        {/* File Browser Dialog */}
        <Dialog open={fileDialogOpen} onOpenChange={setFileDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle>File Browser - Downloads & Progress</DialogTitle>
            </DialogHeader>
            
            <div className="flex-1 overflow-auto">
              {loadingFiles ? (
                <div className="flex items-center justify-center p-8">
                  <div className="text-gray-500">Loading files...</div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Summary */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{files.length}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Total Files</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{files.filter(f => f.type === 'intermediate').length}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Intermediate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{files.filter(f => f.type === 'old').length}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Old Files</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{formatFileSize(files.reduce((sum, f) => sum + f.size, 0))}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Total Size</div>
                    </div>
                  </div>

                  {/* Selection Controls */}
                  <div className="flex flex-wrap items-center gap-2 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => selectAllFiles()}
                    >
                      Select All ({files.length})
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => selectAllFiles('intermediate')}
                    >
                      Select Intermediate ({files.filter(f => f.type === 'intermediate').length})
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => selectAllFiles('old')}
                    >
                      Select Old ({files.filter(f => f.type === 'old').length})
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={clearSelection}
                    >
                      Clear Selection
                    </Button>
                    <div className="ml-auto flex items-center gap-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedFiles.size} selected
                      </span>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        onClick={deleteSelectedFiles}
                        disabled={selectedFiles.size === 0 || deletingFiles}
                      >
                        {deletingFiles ? 'Deleting...' : `Delete Selected (${selectedFiles.size})`}
                      </Button>
                    </div>
                  </div>

                  {/* Files List */}
                  <div className="space-y-2">
                    {files.length === 0 ? (
                      <div className="text-center p-8 text-gray-500">
                        No files found in downloads or progress folders
                      </div>
                    ) : (
                      files.map((file) => (
                        <div 
                          key={file.path}
                          className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                        >
                          <Checkbox
                            checked={selectedFiles.has(file.path)}
                            onCheckedChange={() => toggleFileSelection(file.path)}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="font-medium truncate">{file.name}</div>
                              <Badge className={getFileTypeColor(file.type)}>
                                {file.type}
                              </Badge>
                              <Badge variant="outline">
                                {file.folder}
                              </Badge>
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              {formatFileSize(file.size)} • {file.age}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
        
        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Delete</AlertDialogTitle>
              <AlertDialogDescription>
                {deleteAction?.title}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </main>
  )
}
