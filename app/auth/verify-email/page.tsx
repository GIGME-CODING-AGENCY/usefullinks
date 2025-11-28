'use client'
import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { completeSignInWithEmailLink, isEmailLink } from '@/lib/firebaseClient'
import { getUserFriendlyMessage } from '@/lib/firebase-error-utils'

function VerifyEmail() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const handleEmailVerification = async () => {
      try {
        const url = window.location.href
        
        if (!isEmailLink(url)) {
          setStatus('error')
          setMessage('Invalid verification link')
          return
        }

        // Get email from URL parameters or localStorage
        const urlParams = new URLSearchParams(window.location.search)
        const emailFromUrl = urlParams.get('email')
        const emailFromStorage = localStorage.getItem('emailForSignIn')
        const email = emailFromUrl || emailFromStorage

        if (!email) {
          setStatus('error')
          setMessage('Email address not found. Please try signing in again.')
          return
        }

        // Complete sign in with email link
        const { user, idToken } = await completeSignInWithEmailLink(email)
        
        // Check if this was a signup flow and get referral code
        const isSignupFlow = localStorage.getItem('isSignupFlow') === 'true'
        const referralCode = localStorage.getItem('signupReferralCode')
        
        // Send token to backend to sync with MongoDB
        const response = await fetch('/api/auth/firebase-sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            idToken,
            authMethod: 'email-link',
            referralCode: isSignupFlow && referralCode ? referralCode : undefined
          }),
          credentials: 'include'
        })

        if (response.ok) {
          // Clean up localStorage after successful processing
          if (isSignupFlow) {
            localStorage.removeItem('isSignupFlow')
            localStorage.removeItem('signupReferralCode')
          }
          localStorage.removeItem('emailForSignIn') // Clean up email as well
          
          setStatus('success')
          setMessage('Email verified successfully! Redirecting...')
          
          // Redirect after 2 seconds
          setTimeout(() => {
            window.location.href = '/'
          }, 2000)
        } else {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
          throw new Error(errorData.error || 'Failed to sync with server')
        }
      } catch (error: any) {
        console.error('Email verification error:', error)
        console.log('Error details:', {
          code: error.code,
          message: error.message,
          stack: error.stack
        })
        setStatus('error')
        
        // More specific error messages
        if (error.message && error.message.includes('Email address not found')) {
          setMessage('Email address not found. Please try the passwordless sign-in process again.')
        } else if (error.code === 'auth/invalid-action-code') {
          setMessage('This verification link has expired or been used already.')
        } else if (error.code === 'auth/argument-error') {
          setMessage('Invalid verification link. Please request a new one.')
        } else {
          setMessage(getUserFriendlyMessage(error) || 'Email verification failed')
        }
      }
    }

    handleEmailVerification()
  }, [router])

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
      <div className="content-area max-w-md w-full text-center">
        {status === 'loading' && (
          <>
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Verifying Email</h2>
            <p className="text-muted">Please wait while we verify your email...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="h-16 w-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Email Verified!</h2>
            <p className="text-muted">{message}</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="h-16 w-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Verification Failed</h2>
            <p className="text-destructive mb-6">{message}</p>
            <a href="/login" className="btn-primary px-6 py-2 rounded-md font-medium">
              Back to Login
            </a>
          </>
        )}
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyEmail />
    </Suspense>
  )
}
