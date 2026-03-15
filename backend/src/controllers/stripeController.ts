import { Request, Response } from 'express';
import Stripe from 'stripe';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2024-12-18.acacia' });

export async function createCheckoutSession(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { taskId } = req.body;

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { creator: true },
    });

    if (!task || task.type !== 'PAID' || !task.price) {
      res.status(400).json({ error: 'Ungültiger bezahlter Auftrag' });
      return;
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: { name: task.title, description: task.description },
            unit_amount: Math.round(task.price * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/tasks/${taskId}?payment=success`,
      cancel_url: `${process.env.FRONTEND_URL}/tasks/${taskId}?payment=cancelled`,
      metadata: { taskId, creatorId: task.creatorId },
    });

    await prisma.task.update({
      where: { id: taskId },
      data: { stripeCheckoutSessionId: session.id },
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: 'Checkout fehlgeschlagen' });
  }
}

export async function handleWebhook(req: Request, res: Response): Promise<void> {
  const sig = req.headers['stripe-signature'] as string;

  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const taskId = session.metadata?.taskId;

      if (taskId) {
        await prisma.task.update({
          where: { id: taskId },
          data: { stripePaymentIntentId: session.payment_intent as string },
        });
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ error: 'Webhook fehlgeschlagen' });
  }
}
