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
    signOut,
    isAdmin: () => authService.isAdmin(),
    isNurse: () => authService.isNurse(),
  };
}
