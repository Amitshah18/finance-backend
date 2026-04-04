import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/db';
import { Role, Status } from '@prisma/client'; // <-- Make sure Status is imported if needed, though TS might infer it

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, role } = req.body;

    // 1. Validate input
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    // 2. Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ error: 'User already exists' });
      return;
    }

    // 3. Hash password securely
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 4. Create user (Default to VIEWER if an invalid/no role is provided)
    const validRoles = Object.values(Role);
    const assignedRole = validRoles.includes(role) ? role : 'VIEWER';

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: assignedRole,
      },
    });

    res.status(201).json({ 
      message: 'User registered successfully', 
      user: { id: user.id, email: user.email, role: user.role, status: user.status } 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error during registration' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // 1. Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }
    
    // --> NEW: Enforce Active Status Check <--
    if (user.status === 'INACTIVE') {
      res.status(403).json({ error: 'Account is deactivated. Contact an administrator.' });
      return;
    }

    // 2. Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // 3. Generate JWT Token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: '1d' } // Token expires in 1 day
    );

    res.status(200).json({ 
      message: 'Login successful', 
      token, 
      user: { id: user.id, email: user.email, role: user.role, status: user.status } 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error during login' });
  }
};