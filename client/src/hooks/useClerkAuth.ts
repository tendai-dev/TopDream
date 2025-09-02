import { useUser, useAuth as useClerkAuth, useClerk } from '@clerk/clerk-react';
import { useEffect, useState } from 'react';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'nurse' | 'client';
  clerkId: string;
}

export function useAuth() {
  const { user: clerkUser, isLoaded, isSignedIn } = useUser();
  const { signOut: clerkSignOut } = useClerk();
  const { getToken } = useClerkAuth();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const syncUserWithBackend = async () => {
      if (!isLoaded) {
        return;
      }

      if (!isSignedIn || !clerkUser) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      try {
        // Get the Clerk token
        const token = await getToken();
        
        // Force role to nurse for existing users
        const userRole = 'nurse';
        
        // Sync user with backend
        const response = await fetch('/api/auth/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            clerkId: clerkUser.id,
            email: clerkUser.primaryEmailAddress?.emailAddress || '',
            firstName: clerkUser.firstName || '',
            lastName: clerkUser.lastName || '',
            role: userRole
          })
        });

        if (response.ok) {
          const userData = await response.json();
          setUser({
            id: userData.id,
            email: userData.email,
            firstName: userData.firstName,
            lastName: userData.lastName,
            role: userData.role,
            clerkId: clerkUser.id
          });
        }
      } catch (error) {
        console.error('Failed to sync user with backend:', error);
      } finally {
        setIsLoading(false);
      }
    };

    syncUserWithBackend();
  }, [clerkUser, isLoaded, isSignedIn, getToken]);

  const signOut = async () => {
    try {
      await clerkSignOut();
      setUser(null);
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token');
    }

    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${token}`
      }
    });
  };

  return {
    user,
    isLoading: !isLoaded || isLoading,
    signOut,
    isAdmin: () => user?.role === 'admin',
    isNurse: () => user?.role === 'nurse',
    isClient: () => user?.role === 'client',
    authenticatedFetch,
  };
}
