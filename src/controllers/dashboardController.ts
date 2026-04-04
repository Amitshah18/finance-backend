import { Response } from 'express';
import prisma from '../utils/db';
import { AuthRequest } from '../types';

export const getDashboardSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // 1. Calculate Totals (excluding soft-deleted records)
    const incomeResult = await prisma.financialRecord.aggregate({ 
      _sum: { amount: true }, 
      where: { type: 'INCOME', deletedAt: null } 
    });
    const expenseResult = await prisma.financialRecord.aggregate({ 
      _sum: { amount: true }, 
      where: { type: 'EXPENSE', deletedAt: null } 
    });
    
    const totalIncome = Number(incomeResult._sum.amount || 0);
    const totalExpenses = Number(expenseResult._sum.amount || 0);

    // 2. Category Breakdown (Expenses only)
    const categoryBreakdownData = await prisma.financialRecord.groupBy({
      by: ['category'],
      _sum: { amount: true },
      where: { type: 'EXPENSE', deletedAt: null },
      orderBy: { _sum: { amount: 'desc' } },
    });
    
    const categoryBreakdown = categoryBreakdownData.map((item) => ({
      category: item.category,
      total: Number(item._sum.amount || 0),
    }));

    // 3. Recent Activity (Last 5 active records)
    const recentActivity = await prisma.financialRecord.findMany({
      where: { deletedAt: null },
      orderBy: { date: 'desc' },
      take: 5,
    });

    // 4. Monthly Trends (Last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const recentRecords = await prisma.financialRecord.findMany({
      where: { date: { gte: sixMonthsAgo }, deletedAt: null },
      select: { amount: true, type: true, date: true }
    });

    const monthlyTrends = recentRecords.reduce((acc: any, record) => {
      const month = record.date.toISOString().slice(0, 7); // Format: YYYY-MM
      if (!acc[month]) acc[month] = { income: 0, expense: 0 };
      if (record.type === 'INCOME') acc[month].income += Number(record.amount);
      if (record.type === 'EXPENSE') acc[month].expense += Number(record.amount);
      return acc;
    }, {});

    res.status(200).json({
      summary: { totalIncome, totalExpenses, netBalance: totalIncome - totalExpenses },
      categoryBreakdown,
      recentActivity,
      monthlyTrends,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  }
};