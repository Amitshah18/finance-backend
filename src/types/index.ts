import { Request } from 'express';
import { Role } from '@prisma/client';

export interface AuthPayload {
  id: string;
  role: Role;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}