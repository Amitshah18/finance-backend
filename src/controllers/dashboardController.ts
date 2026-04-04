import { Response } from 'express';
import prisma from '../utils/db';
import { AuthRequest } from '../types';

export const getDashboardSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // 1. Calculate Total Income
    const incomeResult = await prisma.financialRecord.aggregate({
      _sum: { amount: true },
      where: { type: 'INCOME' },
    });
    const totalIncome = Number(incomeResult._sum.amount || 0);

    // 2. Calculate Total Expenses
    const expenseResult = await prisma.financialRecord.aggregate({
      _sum: { amount: true },
      where: { type: 'EXPENSE' },
    });
    const totalExpenses = Number(expenseResult._sum.amount || 0);

    // 3. Calculate Net Balance
    const netBalance = totalIncome - totalExpenses;

    // 4. Get Category-wise Totals (Expense only, for example)
    const categoryBreakdown = await prisma.financialRecord.groupBy({
      by: ['category'],
      _sum: { amount: true },
      where: { type: 'EXPENSE' },
      orderBy: { _sum: { amount: 'desc' } },
    });

    // Format the category breakdown for the frontend
    const formattedCategoryBreakdown = categoryBreakdown.map((item) => ({
      category: item.category,
      total: Number(item._sum.amount || 0),
    }));

    // 5. Get Recent Activity (Last 5 records)
    const recentActivity = await prisma.financialRecord.findMany({
      orderBy: { date: 'desc' },
      take: 5,
    });

    res.status(200).json({
      summary: {
        totalIncome,
        totalExpenses,
        netBalance,
      },
      categoryBreakdown: formattedCategoryBreakdown,
      recentActivity,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  }
};