import prisma from '../utils/db';

export const getRecordsService = async (filters: any, page: number, limit: number) => {
  const skip = (page - 1) * limit;
  
  // Combine user filters with the strict rule: only fetch active records
  const activeFilters = { ...filters, deletedAt: null };

  const records = await prisma.financialRecord.findMany({
    where: activeFilters,
    skip,
    take: limit,
    orderBy: { date: 'desc' },
  });

  const total = await prisma.financialRecord.count({ where: activeFilters });

  return { records, total, page, totalPages: Math.ceil(total / limit) };
};

export const updateRecordService = async (id: string, data: any) => {
  try {
    // Ensure the record exists and hasn't been soft-deleted
    const existing = await prisma.financialRecord.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new Error('RECORD_NOT_FOUND');

    return await prisma.financialRecord.update({ where: { id }, data });
  } catch (error: any) {
    if (error.code === 'P2025') throw new Error('RECORD_NOT_FOUND');
    throw error;
  }
};

export const deleteRecordService = async (id: string) => {
  try {
    // Ensure the record exists and hasn't been soft-deleted already
    const existing = await prisma.financialRecord.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new Error('RECORD_NOT_FOUND');

    // SOFT DELETE: Update the deletedAt timestamp instead of removing the row
    return await prisma.financialRecord.update({ 
      where: { id }, 
      data: { deletedAt: new Date() } 
    });
  } catch (error: any) {
    if (error.code === 'P2025') throw new Error('RECORD_NOT_FOUND');
    throw error;
  }
};