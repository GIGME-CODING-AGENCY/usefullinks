"use client"

import { useEffect, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/app/auth-context'

const publicPaths = ['/login', '/signup', '/password-reset', '/verify-email']

export function useAuthRedirect() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const shouldRedirect = useCallback(() => {
    const isPublicPage = publicPaths.includes(pathname)
    
    // If user is on public page and logged in, redirect to welcome page
    if (isPublicPage && user) {
      return '/welcome'
    }
    
    // If user is on protected page and not logged in, redirect to login
    if (!isPublicPage && !user && !loading) {
      return '/login'
    }
    
    return null
  }, [user, loading, pathname])

  useEffect(() => {
    const redirectPath = shouldRedirect()
    if (redirectPath) {
      router.push(redirectPath)
    }
  }, [shouldRedirect, router])
}
