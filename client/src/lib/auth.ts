import { User } from "@shared/schema";

// Mock auth functions - replace with actual Clerk integration
export interface AuthUser extends User {
  clerkId: string;
}

class AuthService {
  private user: AuthUser | null = null;
  private listeners: Array<(user: AuthUser | null) => void> = [];

  constructor() {
    // TODO: Initialize Clerk and set up authentication
    this.checkAuth();
  }

  private async checkAuth() {
    // TODO: Check if user is authenticated with Clerk
    // For now, mock a user for development
    const mockUser: AuthUser = {
      id: "user1",
      clerkId: "clerk_user1",
      email: "dr.chen@healthscreen.com",
      firstName: "Sarah",
      lastName: "Chen",
      role: "nurse",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.setUser(mockUser);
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

  getUser() {
    return this.user;
  }

  async signIn(email: string, password: string): Promise<AuthUser> {
    // TODO: Implement Clerk sign in
    const mockUser: AuthUser = {
      id: "user1",
      clerkId: "clerk_user1",
      email,
      firstName: "Sarah",
      lastName: "Chen",
      role: email.includes("admin") ? "admin" : "nurse",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.setUser(mockUser);
    return mockUser;
  }

  async signOut() {
    // TODO: Implement Clerk sign out
    this.setUser(null);
  }

  isAdmin() {
    return this.user?.role === "admin";
  }

  isNurse() {
    return this.user?.role === "nurse";
  }
}

export const authService = new AuthService();
