import { Response } from 'express';
import { AuthRequest } from '../types';
import { recordSchema } from '../utils/validators';
import prisma from '../utils/db';
import * as recordService from '../services/recordService';
import { RecordType } from '@prisma/client';

export const createRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Validation
    const validatedData = recordSchema.parse(req.body);
    const record = await prisma.financialRecord.create({
      data: { ...validatedData, date: new Date(validatedData.date), createdBy: req.user!.id },
    });
    res.status(201).json({ message: 'Record created', record });
  } catch (error: any) {
    if (error.errors) res.status(400).json({ error: error.errors }); // Zod error
    else res.status(500).json({ error: 'Failed to create record' });
  }
};

export const getRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const { type, category } = req.query;

    const filters: any = {};
    if (type) filters.type = type as RecordType;
    if (category) filters.category = category as string;

    const data = await recordService.getRecordsService(filters, page, limit);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch records' });
  }
};

export const updateRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const record = await recordService.updateRecordService(req.params.id, req.body);
    res.status(200).json({ message: 'Record updated', record });
  } catch (error: any) {
    if (error.message === 'RECORD_NOT_FOUND') res.status(404).json({ error: 'Record not found' });
    else res.status(500).json({ error: 'Update failed' });
  }
};

export const deleteRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await recordService.deleteRecordService(req.params.id);
    res.status(200).json({ message: 'Record deleted' });
  } catch (error: any) {
    if (error.message === 'RECORD_NOT_FOUND') res.status(404).json({ error: 'Record not found' });
    else res.status(500).json({ error: 'Delete failed' });
  }
};