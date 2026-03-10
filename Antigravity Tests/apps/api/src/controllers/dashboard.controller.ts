import { Request, Response } from 'express';
import { DashboardService } from '../services/dashboard.service.js';
import { catchAsync } from '../lib/catchAsync.js';

export const getDashboard = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const data = await DashboardService.getDashboardData(userId);
  
  res.json({
    success: true,
    data,
  });
});
