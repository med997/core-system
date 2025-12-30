import { PrismaClient } from '@prisma/client';
import * as jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export interface Context {
  prisma: PrismaClient;
  user?: {
    id: string;
    email: string;
    username?: string;
  };
}

export function createContext(opts: { req?: any; res?: any }): Context {
  try {
    const ctx: Context = {
      prisma,
    };

    // Extract user from JWT token in headers
    if (opts.req) {
      const authHeader = opts.req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        try {
          const decoded = jwt.verify(token, process.env['JWT_SECRET'] || 'super_secret_jwt_key_123') as any;
          ctx.user = {
            id: decoded.sub,
            email: decoded.email || decoded.username, // Use email if available, fallback to username
            username: decoded.username,
          };
        } catch (error) {
          // Invalid token, continue without user
          // Don't log this as it's expected for unauthenticated requests
        }
      }
    }

    return ctx;
  } catch (error: any) {
    console.error('Error creating context:', error);
    // Return minimal context even if there's an error
    return {
      prisma,
    };
  }
}

