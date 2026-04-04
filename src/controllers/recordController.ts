import { Response } from 'express';
import prisma from '../utils/db';
import { AuthRequest } from '../types';
import { RecordType } from '@prisma/client';

export const createRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { amount, type, category, date, notes } = req.body;
    const userId = req.user?.id;

    if (!amount || !type || !category || !date) {
      res.status(400).json({ error: 'Amount, type, category, and date are required' });
      return;
    }

    const record = await prisma.financialRecord.create({
      data: {
        amount,
        type: type as RecordType,
        category,
        date: new Date(date),
        notes,
        createdBy: userId!,
      },
    });

    res.status(201).json({ message: 'Record created successfully', record });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create record' });
  }
};

export const getRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Extract optional query parameters for filtering
    const { type, category, startDate, endDate } = req.query;

    // Build the dynamic filter object
    const filter: any = {};
    if (type) filter.type = type as RecordType;
    if (category) filter.category = category as string;
    if (startDate && endDate) {
      filter.date = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string),
      };
    }

    const records = await prisma.financialRecord.findMany({
      where: filter,
      orderBy: { date: 'desc' },
    });

    res.status(200).json({ records });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch records' });
  }
};

export const updateRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { amount, type, category, date, notes } = req.body;

    const record = await prisma.financialRecord.update({
      where: { id },
      data: {
        ...(amount && { amount }),
        ...(type && { type: type as RecordType }),
        ...(category && { category }),
        ...(date && { date: new Date(date) }),
        ...(notes !== undefined && { notes }),
      },
    });

    res.status(200).json({ message: 'Record updated successfully', record });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update record. It may not exist.' });
  }
};

export const deleteRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.financialRecord.delete({
      where: { id },
    });

    res.status(200).json({ message: 'Record deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete record' });
  }
};