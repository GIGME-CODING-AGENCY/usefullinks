"use client"

import { useState } from 'react'
import { useAuth } from '@/app/auth-context'
import { useLoading } from '@/components/LoadingProvider'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'
import { toast } from 'sonner'

export function LogoutButton() {
  const { logout } = useAuth()
  const { setIsLoading, setLoadingMessage } = useLoading()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    setIsLoading(true)
    setLoadingMessage("Signing out...")
    
    try {
      await logout()
      toast.success("Signed out successfully")
      window.location.href = '/login'
    } catch (error) {
      toast.error("Failed to sign out")
    } finally {
      setIsLoggingOut(false)
      setIsLoading(false)
    }
  }

  return (
    <Button
      onClick={handleLogout}
      disabled={isLoggingOut}
      variant="ghost"
      className="w-full justify-start gap-3 p-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
    >
      <LogOut className="h-4 w-4" />
      <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
    </Button>
  )
}