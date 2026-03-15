import { Router } from 'express';
import { createReview, getReviewsForUser } from '../controllers/reviewController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/', authMiddleware, createReview);
router.get('/user/:userId', getReviewsForUser);

export default router;
