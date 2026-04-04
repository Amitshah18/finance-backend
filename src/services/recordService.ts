import prisma from '../utils/db';
import { RecordType } from '@prisma/client';

export const getRecordsService = async (filters: any, page: number, limit: number) => {
  const skip = (page - 1) * limit;
  
  // We will add soft delete later, so we only fetch records where deletedAt is null (if the column existed, we'll add it in commit 2)
  const records = await prisma.financialRecord.findMany({
    where: filters,
    skip,
    take: limit,
    orderBy: { date: 'desc' },
  });

  const total = await prisma.financialRecord.count({ where: filters });

  return { records, total, page, totalPages: Math.ceil(total / limit) };
};

export const updateRecordService = async (id: string, data: any) => {
  try {
    return await prisma.financialRecord.update({ where: { id }, data });
  } catch (error: any) {
    if (error.code === 'P2025') throw new Error('RECORD_NOT_FOUND');
    throw error;
  }
};

export const deleteRecordService = async (id: string) => {
  try {
    // For now it's a hard delete. We will make it soft delete in Phase 2.
    return await prisma.financialRecord.delete({ where: { id } });
  } catch (error: any) {
    if (error.code === 'P2025') throw new Error('RECORD_NOT_FOUND');
    throw error;
  }
};