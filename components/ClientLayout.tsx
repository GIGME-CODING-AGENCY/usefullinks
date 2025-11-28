"use client"

import { usePathname } from 'next/navigation'
import { useAuthRedirect } from '@/hooks/use-auth-redirect'

const publicPaths = ['/login', '/signup', '/password-reset', '/verify-email']

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  useAuthRedirect()

  return (
    <div className="flex-1">
      {children}
    </div>
  )
}
