import { Router } from 'express';
import { createCheckoutSession } from '../controllers/stripeController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/create-checkout-session', authMiddleware, createCheckoutSession);

export default router;
