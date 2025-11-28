'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { PasswordInput } from '@/components/ui/password-input'

export default function MakeAdminPage() {
  const [secret, setSecret] = useState('')
  const [email, setEmail] = useState('')
  const [userId, setUserId] = useState('')
  const [makeAdmin, setMakeAdmin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!secret.trim()) {
      toast.error('Admin secret is required')
      return
    }
    if (!email.trim() && !userId.trim()) {
      toast.error('Provide an email or userId')
      return
    }
    setLoading(true)
    setResult(null)
    try {
      const body: any = { isAdmin: makeAdmin }
      if (email.trim()) body.email = email.trim()
      if (userId.trim()) body.userId = userId.trim()

      const res = await fetch('/api/admin/make-admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${secret.trim()}`,
        },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Request failed')
      } else {
        toast.success(makeAdmin ? 'User promoted to admin' : 'User admin removed')
        setResult(data)
      }
    } catch (e) {
      toast.error('Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-xl border border-neutral-200 dark:border-neutral-800 p-5 bg-white dark:bg-neutral-900">
        <h1 className="text-2xl font-bold mb-4">Make Admin</h1>
        <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-4">Enter the admin secret and a user email or id. This will call the protected API.</p>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="block text-sm mb-1">Admin secret</label>
            <PasswordInput
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Enter ADMIN_SECRET"
              className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">User email (optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">User ID (optional)</label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Mongo ObjectId"
                className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input id="makeAdmin" type="checkbox" checked={makeAdmin} onChange={(e) => setMakeAdmin(e.target.checked)} />
            <label htmlFor="makeAdmin" className="text-sm">Grant admin (uncheck to remove)</label>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full p-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-neutral-400"
          >
            {loading ? 'Submitting...' : 'Submit'}
          </button>
        </form>

        {result && (
          <div className="mt-4 text-sm p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
            <div><span className="font-semibold">User:</span> {result.email} ({result.id})</div>
            <div><span className="font-semibold">isAdmin:</span> {String(result.isAdmin)}</div>
          </div>
        )}
      </div>
    </main>
  )
}
