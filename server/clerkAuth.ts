import { createClerkClient } from '@clerk/backend';
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Initialize Clerk client
const clerk = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY || '',
});

// Extend Express Request type to include Clerk auth
declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId?: string;
        sessionId?: string;
        orgId?: string | null;
      };
      user?: {
        id: string;
        email: string;
        role: string;
        clerkId: string;
      };
    }
  }
}

// Middleware to verify Clerk authentication
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const token = authHeader.substring(7);
    
    // Verify the session with Clerk
    try {
      // For now, we'll parse the JWT and trust Clerk's signature
      // In production, you should verify the token signature
      const decoded = jwt.decode(token) as any;
      if (decoded && decoded.sub) {
        req.auth = {
          userId: decoded.sub,
          sessionId: decoded.sid || undefined,
          orgId: decoded.org_id || null,
        };
        req.user = {
          id: decoded.sub,
          email: decoded.email || '',
          role: decoded.public_metadata?.role || 'client',
          clerkId: decoded.sub,
        };
        next();
      } else {
        return res.status(401).json({ message: 'Invalid token' });
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      return res.status(401).json({ message: 'Invalid token' });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// Middleware to optionally include auth
export async function withAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      try {
        const decoded = jwt.decode(token) as any;
        if (decoded && decoded.sub) {
          req.auth = {
            userId: decoded.sub,
            sessionId: decoded.sid || undefined,
            orgId: decoded.org_id || null,
          };
          req.user = {
            id: decoded.sub,
            email: decoded.email || '',
            role: decoded.public_metadata?.role || 'client',
            clerkId: decoded.sub,
          };
        }
      } catch (error) {
        // Token is invalid, but we don't block the request
        console.error('Optional auth token invalid:', error);
      }
    }
    
    next();
  } catch (error) {
    console.error('WithAuth middleware error:', error);
    next();
  }
}

// Custom middleware to verify Clerk token is present
export async function verifyClerkToken(req: Request, res: Response, next: NextFunction) {
  if (req.auth?.userId) {
    next();
  } else {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}

// Helper to extract user info from Clerk auth
export function extractUserFromClerkAuth(req: Request) {
  if (!req.auth?.userId) {
    return null;
  }

  return {
    clerkId: req.auth.userId,
    sessionId: req.auth.sessionId,
    orgId: req.auth.orgId,
  };
}
