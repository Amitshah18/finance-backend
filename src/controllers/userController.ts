import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../utils/db';
import { userUpdateSchema } from '../utils/validators';

export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, role: true, status: true, createdAt: true }
    });
    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const validatedData = userUpdateSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: validatedData,
      select: { id: true, email: true, role: true, status: true } // Don't return password hash
    });
    res.status(200).json({ message: 'User updated', user });
  } catch (error: any) {
    if (error.code === 'P2025') res.status(404).json({ error: 'User not found' });
    else res.status(400).json({ error: 'Update failed' });
  }
};