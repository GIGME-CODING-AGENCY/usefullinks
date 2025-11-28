'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { signInWithCustomToken, sendEmailVerification } from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/firebaseClient';

export default function EmailVerificationPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('error');
  const [emailSent, setEmailSent] = useState(false);
  const [email, setEmail] = useState('');

  const handleResendVerification = async () => {
    if (!email || !email.trim()) {
      setMessageType('error');
      setMessage('Please enter your email address.');
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const auth = getFirebaseAuth();
      
      // Step 1: Get custom token from our API
      const response = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessageType('error');
        setMessage(data.error || 'Failed to send verification email. Please try again.');
        return;
      }

      // Step 2: Sign in with custom token temporarily
      const userCredential = await signInWithCustomToken(auth, data.customToken);
      
      // Step 3: Send verification email
      await sendEmailVerification(userCredential.user, {
        url: `${window.location.origin}/login`,
        handleCodeInApp: false,
      });

      // Step 4: Sign out immediately for security
      await auth.signOut();

      setMessageType('success');
      setMessage('Verification email sent successfully! Please check your inbox and spam folder.');
      setEmailSent(true);

    } catch (error: any) {
      console.error('Resend verification error:', error);
      setMessageType('error');
      
      if (error.code === 'auth/too-many-requests') {
        setMessage('Too many verification emails sent. Please wait a moment before requesting another.');
      } else if (error.code === 'auth/invalid-email') {
        setMessage('Please enter a valid email address.');
      } else {
        setMessage('Failed to send verification email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
            <Mail className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Verify Your Email</h1>
          <p className="text-muted-foreground mt-2">
            We've sent you a verification link to complete your account setup
          </p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Email Verification Required</CardTitle>
            <CardDescription className="text-center">
              Please check your email and click the verification link to activate your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            {message && (
              <Alert className={`mb-4 ${messageType === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                <div className="flex items-center gap-2">
                  {messageType === 'success' ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <AlertDescription className={messageType === 'success' ? 'text-green-800' : 'text-red-800'}>
                    {message}
                  </AlertDescription>
                </div>
              </Alert>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-4">
                  Enter your email address to receive a new verification link.
                </p>
                
                <Button
                  onClick={handleResendVerification}
                  disabled={loading}
                  className="w-full"
                  variant={emailSent ? "outline" : "default"}
                >
                  {loading ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="mr-2 h-4 w-4" />
                      {emailSent ? 'Resend Verification Email' : 'Send Verification Email'}
                    </>
                  )}
                </Button>
              </div>

              <div className="text-center">
                <Link 
                  href="/login" 
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  Back to Login
                </Link>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">How to verify your email:</h4>
              <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                <li>Check your email inbox (and spam folder)</li>
                <li>Look for an email from our service</li>
                <li>Click the "Verify Email" button in the email</li>
                <li>Return to the login page and sign in</li>
              </ol>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            Having trouble?{' '}
            <Link href="/password-reset" className="font-medium text-primary hover:underline">
              Try password reset instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
