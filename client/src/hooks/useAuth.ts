import { useState, useEffect } from "react";
import { authService, type AuthUser } from "@/lib/auth";

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.subscribe((user) => {
      setUser(user);
      setIsLoading(false);
    });

    // Initial user state
    setUser(authService.getUser());
    setIsLoading(false);

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const user = await authService.signIn(email, password);
      return user;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (email: string, password: string, firstName: string, lastName: string, role: 'admin' | 'nurse' | 'client' = 'client') => {
    setIsLoading(true);
    try {
      const user = await authService.signUp(email, password, firstName, lastName, role);
      return user;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      await authService.signOut();
    } finally {
      setIsLoading(false);
    }
  };

  return {
    user,
    isLoading,
    signIn,
    signUp,
    signOut,
    isAdmin: () => authService.isAdmin(),
    isNurse: () => authService.isNurse(),
    isClient: () => authService.isClient(),
    authenticatedFetch: authService.authenticatedFetch.bind(authService),
  };
}
