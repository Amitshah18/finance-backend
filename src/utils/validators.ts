import { z } from 'zod';
import { RecordType, Role, Status } from '@prisma/client';

export const recordSchema = z.object({
  amount: z.number().positive("Amount must be greater than 0"),
  type: z.nativeEnum(RecordType),
  category: z.string().min(1, "Category is required"),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid date format"),
  notes: z.string().optional(),
});

export const userUpdateSchema = z.object({
  role: z.nativeEnum(Role).optional(),
  status: z.nativeEnum(Status).optional(),
});