/**
 * Utility functions to clean up Firebase error messages
 */

export function getCleanErrorMessage(error: any): string {
  // If we have an error code, return just the code
  if (error.code) {
    return error.code;
  }
  
  // If we have an error message, clean it up
  if (error.message) {
    // Remove "Firebase: Error" prefix and parentheses
    let cleanMessage = error.message.replace(/^Firebase: Error \(([^)]+)\).*/, '$1');
    
    // If the regex didn't match, just return the original message
    if (cleanMessage === error.message) {
      return error.message;
    }
    
    return cleanMessage;
  }
  
  return 'Unknown error';
}

export function getUserFriendlyMessage(error: any): string {
  const code = error.code || getCleanErrorMessage(error);
  
  switch (code) {
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/user-not-found':
      return 'No account found with this email. Please sign up first.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Please choose a stronger password.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/invalid-action-code':
      return 'The verification link is invalid or has expired.';
    case 'auth/expired-action-code':
      return 'The verification link has expired. Please request a new one.';
    case 'Email not verified':
      return 'Please verify your email address before signing in. Check your inbox for a verification link.';
    default:
      return code.startsWith('auth/') ? code : 'Authentication failed. Please try again.';
  }
}
