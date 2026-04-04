import { Router } from 'express';
import { getDashboardSummary } from '../controllers/dashboardController';
import { authenticate, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

// Require login, then check if user is an ANALYST or ADMIN
router.get('/summary', authenticate, authorizeRole(['VIEWER', 'ANALYST', 'ADMIN']), getDashboardSummary);

export default router;