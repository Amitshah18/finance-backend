import { Router } from 'express';
import { getUsers, updateUser } from '../controllers/userController';
import { authenticate, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);
router.use(authorizeRole(['ADMIN'])); // ONLY Admins can manage users

router.get('/', getUsers);
router.patch('/:id', updateUser);

export default router;