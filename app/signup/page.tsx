'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  signInWithGooglePopup, 
  createUserWithEmail,
  sendSignInLink 
} from '@/lib/firebaseClient';
import { getUserFriendlyMessage } from '@/lib/firebase-error-utils';
import { PasswordInput } from '@/components/ui/password-input';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [emailLinkLoading, setEmailLinkLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('error');
  const [showPasswordless, setShowPasswordless] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams?.get("ref") || "";
    if (code) setReferralCode(code);
  }, [searchParams]);

  useEffect(() => {
    setMessage('');
  }, []);

  const handleEmailPasswordSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setMessageType('error');
    
    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters long.");
      setLoading(false);
      return;
    }
    
    try {
      const { user: firebaseUser, idToken } = await createUserWithEmail(email, password);
      
      const response = await fetch("/api/auth/firebase-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          idToken, 
          authMethod: 'email-password',
          referralCode: referralCode || undefined 
        }),
        credentials: "include"
      });
      
      if (response.ok) {
        const data = await response.json()
        setMessageType('success');
        if (data.needsEmailVerification) {
          setMessage("Account created successfully! Please check your email for a verification link before signing in.");
        } else {
          setMessage("Account created successfully! Redirecting...");
          setTimeout(() => {
            window.location.href = "/";
          }, 2000);
        }
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setReferralCode('');
      } else {
        const data = await response.json();
        throw new Error(data.error || "Failed to sync with server");
      }
    } catch (error: any) {
      setMessageType('error');
      if (error.code === 'auth/email-already-in-use') {
        setMessage("An account with this email already exists. Please sign in instead.");
      } else if (error.code === 'auth/invalid-email') {
        setMessage("Please enter a valid email address.");
      } else if (error.code === 'auth/weak-password') {
        setMessage("Password is too weak. Please choose a stronger password.");
      } else {
        setMessage(getUserFriendlyMessage(error) || "Failed to create account. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setGoogleLoading(true);
      setMessage("");
      
      const idToken = await signInWithGooglePopup();
      const ref = referralCode || searchParams?.get("ref") || undefined;
      
      const response = await fetch("/api/auth/firebase-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, authMethod: 'google', referralCode: ref }),
        credentials: "include",
      });
      
      if (response.ok) {
        window.location.href = "/";
      } else {
        const data = await response.json().catch(() => ({}));
        if (response.status === 403 && data.error === 'Email not verified') {
          throw new Error(data.message || "Please verify your email address before signing in.");
        }
        throw new Error(data.error || "Google sign-up failed");
      }
    } catch (error: any) {
      setMessageType('error');
      setMessage(getUserFriendlyMessage(error) || "Google sign-up was cancelled or failed.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleEmailLinkSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailLinkLoading(true);
    setMessage("");
    
    try {
      if (referralCode) {
        localStorage.setItem('signupReferralCode', referralCode);
      }
      
      localStorage.setItem('isSignupFlow', 'true');
      
      await sendSignInLink(email);
      setMessageType('success');
      setMessage("Sign-up link sent! Check your email and click the link to create your account.");
    } catch (error: any) {
      setMessageType('error');
      setMessage(getUserFriendlyMessage(error) || "Failed to send sign-up link.");
    } finally {
      setEmailLinkLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-green-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '3s'}}></div>
      </div>
      
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-4">
            Create Account
          </h1>
          <p className="text-gray-400 text-lg">Join us to start sharing links</p>
        </div>

        <div className="bg-gray-900/60 border border-white/10 rounded-2xl p-8 backdrop-blur-xl shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-blue-500/5 rounded-2xl"></div>
          <div className="relative">
            {!showPasswordless ? (
              <form onSubmit={handleEmailPasswordSignup} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-white font-medium">
                    Email Address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="bg-gray-800/50 border-white/10 text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20"
                    required
                    autoComplete="username"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="text-white font-medium">
                    Password
                  </label>
                  <PasswordInput
                    id="password"
                    placeholder="Create a strong password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="bg-gray-800/50 border-white/10 text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20"
                    required
                    autoComplete="new-password"
                    minLength={6}
                  />
                  <p className="text-gray-400 text-xs">
                    Must be at least 6 characters long
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="text-white font-medium">
                    Confirm Password
                  </label>
                  <PasswordInput
                    id="confirmPassword"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="bg-gray-800/50 border-white/10 text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20"
                    required
                    autoComplete="new-password"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="referralCode" className="text-white font-medium">
                    Referral Code <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <Input
                    id="referralCode"
                    type="text"
                    placeholder="Enter referral code"
                    value={referralCode}
                    onChange={e => setReferralCode(e.target.value)}
                    className="bg-gray-800/50 border-white/10 text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20"
                  />
                  <p className="text-gray-400 text-xs">
                    Get extra benefits with a referral code
                  </p>
                </div>

                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold py-3 rounded-xl transition-all duration-300 disabled:opacity-50"
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleEmailLinkSignup} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="email-link" className="text-white font-medium">
                    Email Address
                  </label>
                  <Input
                    id="email-link"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="bg-gray-800/50 border-white/10 text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20"
                    required
                  />
                  <p className="text-gray-400 text-sm">
                    We'll send you a secure link to create your account
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="referralCode-link" className="text-white font-medium">
                    Referral Code <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <Input
                    id="referralCode-link"
                    type="text"
                    placeholder="Enter referral code"
                    value={referralCode}
                    onChange={e => setReferralCode(e.target.value)}
                    className="bg-gray-800/50 border-white/10 text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20"
                  />
                  <p className="text-gray-400 text-xs">
                    Get extra benefits with a referral code
                  </p>
                </div>

                <Button 
                  type="submit" 
                  disabled={emailLinkLoading}
                  className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold py-3 rounded-xl transition-all duration-300 disabled:opacity-50"
                >
                  {emailLinkLoading ? 'Sending Link...' : 'Send Sign-Up Link'}
                </Button>

                <button
                  type="button"
                  onClick={() => setShowPasswordless(false)}
                  className="w-full text-sm text-green-400 hover:text-green-300 transition-colors"
                >
                  ← Back to password signup
                </button>
              </form>
            )}

            {message && (
              <div className={`mt-6 p-4 rounded-xl border ${
                messageType === 'success'
                  ? 'bg-green-500/10 border-green-500/20 text-green-400'
                  : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                <p className="text-sm text-center">{message}</p>
              </div>
            )}

            <div className="my-6 flex items-center">
              <div className="flex-1 h-px bg-white/10"></div>
              <span className="px-4 text-gray-400 text-sm">or</span>
              <div className="flex-1 h-px bg-white/10"></div>
            </div>

            <Button
              onClick={handleGoogleSignup}
              disabled={googleLoading}
              variant="outline"
              className="w-full bg-white hover:bg-gray-50 text-gray-900 border-gray-300 py-3 font-medium transition-colors disabled:opacity-70 mb-3"
            >
              {googleLoading ? (
                <>
                  <div className="h-5 w-5 border-2 border-gray-600/30 border-t-gray-600 rounded-full animate-spin mr-3" />
                  Creating account...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </>
              )}
            </Button>

            {!showPasswordless && (
              <Button
                type="button"
                onClick={() => setShowPasswordless(true)}
                variant="outline"
                className="w-full bg-gray-800/50 border-white/10 text-white hover:bg-gray-800 py-3 font-medium transition-colors"
              >
                Sign up with Email Link (No Password)
              </Button>
            )}

            <div className="mt-6 text-center">
              <p className="text-gray-400">
                Already have an account?{' '}
                <a href="/login" className="text-green-400 hover:text-green-300 font-medium transition-colors">
                  Sign in
                </a>
              </p>
            </div>

            <div className="mt-6 text-center">
              <p className="text-gray-400 text-xs">
                By creating an account, you agree to our{' '}
                <a href="/terms" className="text-green-400 hover:text-green-300 transition-colors">Terms of Service</a>
                {' '}and{' '}
                <a href="/privacy" className="text-green-400 hover:text-green-300 transition-colors">Privacy Policy</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
