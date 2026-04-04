import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { AuthRequest, AuthPayload } from '../types';

// Middleware to check if user is logged in (has a valid token)
export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Access denied. No token provided.' });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as AuthPayload;
    req.user = decoded; // Attach the user payload to the request object
    next(); // Move to the next function/controller
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

// Middleware to check if the logged-in user has the required roles
export const authorizeRole = (allowedRoles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'Forbidden. You do not have permission for this action.' });
      return;
    }
    next();
  };
};