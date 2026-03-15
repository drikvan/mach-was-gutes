import { Router } from 'express';
import { createTask, getTasks, getTask, acceptTask, completeTask, getMyTasks } from '../controllers/taskController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', getTasks);
router.get('/mine', authMiddleware, getMyTasks);
router.get('/:taskId', getTask);
router.post('/', authMiddleware, createTask);
router.post('/:taskId/accept', authMiddleware, acceptTask);
router.post('/:taskId/complete', authMiddleware, completeTask);

export default router;
