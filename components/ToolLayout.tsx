'use client'
import { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

interface ToolLayoutProps {
  children: ReactNode
  title: string
  description: string
  category?: string
}

export default function ToolLayout({ children, title, description, category }: ToolLayoutProps) {
  return (
    <main className="flex min-h-screen flex-col items-center p-6">
      <div className="w-full max-w-4xl">
        {/* Navigation */}
        <div className="mb-6">
          <Link href="/tools" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4">
            <ArrowLeft size={20} />
            Back to Tools
          </Link>
          {category && (
            <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">
              {category}
            </div>
          )}
          <h1 className="text-4xl font-bold mb-2">{title}</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            {description}
          </p>
        </div>

        {/* Tool Content */}
        <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-6">
          {children}
        </div>

        {/* Related Tools - can be customized per tool */}
        <div className="mt-8 text-center">
          <Link 
            href="/tools" 
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Explore More Tools
          </Link>
        </div>
      </div>
    </main>
  )
}
