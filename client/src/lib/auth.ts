import { User } from "@shared/schema";

export interface AuthUser extends User {
  clerkId: string;
}

interface LoginResponse {
  user: AuthUser;
  token: string;
}

class AuthService {
  private user: AuthUser | null = null;
  private listeners: Array<(user: AuthUser | null) => void> = [];
  private token: string | null = null;

  constructor() {
    this.checkAuth();
  }

  private async checkAuth() {
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const user = await response.json();
          this.token = token;
          this.setUser(user);
        } else {
          this.clearAuth();
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        this.clearAuth();
      }
    }
  }

  subscribe(listener: (user: AuthUser | null) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private setUser(user: AuthUser | null) {
    this.user = user;
    this.listeners.forEach(listener => listener(user));
  }

  private clearAuth() {
    this.user = null;
    this.token = null;
    localStorage.removeItem('auth_token');
    this.listeners.forEach(listener => listener(null));
  }

  getUser() {
    return this.user;
  }

  getToken() {
    return this.token;
  }

  async signIn(email: string, password: string): Promise<AuthUser> {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const data: LoginResponse = await response.json();
      this.token = data.token;
      localStorage.setItem('auth_token', data.token);
      this.setUser(data.user);
      return data.user;
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    }
  }

  async signUp(email: string, password: string, firstName: string, lastName: string, role: 'admin' | 'nurse' | 'client' = 'client'): Promise<AuthUser> {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password, firstName, lastName, role })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Registration failed');
      }

      const data: LoginResponse = await response.json();
      this.token = data.token;
      localStorage.setItem('auth_token', data.token);
      this.setUser(data.user);
      return data.user;
    } catch (error) {
      console.error('Sign up failed:', error);
      throw error;
    }
  }

  async signOut() {
    try {
      if (this.token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.token}`
          }
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearAuth();
    }
  }

  isAdmin() {
    return this.user?.role === "admin";
  }

  isNurse() {
    return this.user?.role === "nurse";
  }

  isClient() {
    return this.user?.role === "client";
  }

  // Helper method to make authenticated requests
  async authenticatedFetch(url: string, options: RequestInit = {}) {
    if (!this.token) {
      throw new Error('No authentication token');
    }

    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${this.token}`
      }
    });
  }
}

export const authService = new AuthService();
