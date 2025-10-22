// middleware/auth.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { memberHasPermission, memberHasRole } from "../db/helpers";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: {
        memberId: string;
        email: string;
      };
    }
  }
}

/**
 * Middleware to verify JWT token
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.substring(7);

    const decoded = jwt.verify(token, JWT_SECRET) as {
      memberId: string;
      email: string;
    };

    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

/**
 * Middleware to check if user has required permission
 */
export const requirePermission = (permissionName: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const hasPermission = await memberHasPermission(
        req.user.memberId,
        permissionName
      );

      if (!hasPermission) {
        return res.status(403).json({
          error: "Forbidden",
          message: `Required permission: ${permissionName}`,
        });
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};

/**
 * Middleware to check if user has required role
 */
export const requireRole = (roleName: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const hasRole = await memberHasRole(req.user.memberId, roleName);

      if (!hasRole) {
        return res.status(403).json({
          error: "Forbidden",
          message: `Required role: ${roleName}`,
        });
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};

/**
 * Middleware to check if user has ANY of the required roles
 */
export const requireAnyRole = (roleNames: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      for (const roleName of roleNames) {
        const hasRole = await memberHasRole(req.user.memberId, roleName);
        if (hasRole) {
          return next();
        }
      }

      return res.status(403).json({
        error: "Forbidden",
        message: `Required one of roles: ${roleNames.join(", ")}`,
      });
    } catch (err) {
      next(err);
    }
  };
};