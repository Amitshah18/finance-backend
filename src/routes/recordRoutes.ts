import { Router } from 'express';
import { createRecord, getRecords, updateRecord, deleteRecord } from '../controllers/recordController';
import { authenticate, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

// 1. All routes here require the user to be logged in
router.use(authenticate);

// 2. READ: Analysts and Admins can view records
router.get('/', authorizeRole(['ANALYST', 'ADMIN']), getRecords);

// 3. WRITE: Only Admins can create, update, or delete records
router.post('/', authorizeRole(['ADMIN']), createRecord);
router.put('/:id', authorizeRole(['ADMIN']), updateRecord);
router.delete('/:id', authorizeRole(['ADMIN']), deleteRecord);

export default router;