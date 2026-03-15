import { Response } from 'express';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth';
import { awardPointsAndCheckBadges } from './gamificationController';

export async function createReview(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { taskId, rating, comment } = req.body;

    if (rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Bewertung muss zwischen 1 und 5 liegen' });
      return;
    }

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) {
      res.status(404).json({ error: 'Auftrag nicht gefunden' });
      return;
    }

    if (task.status !== 'COMPLETED') {
      res.status(400).json({ error: 'Auftrag muss abgeschlossen sein' });
      return;
    }

    const isCreator = task.creatorId === req.userId;
    const isHelper = task.helperId === req.userId;

    if (!isCreator && !isHelper) {
      res.status(403).json({ error: 'Keine Berechtigung für diese Bewertung' });
      return;
    }

    // The reviewee is the other person
    const revieweeId = isCreator ? task.helperId! : task.creatorId;

    // Check if already reviewed
    const existing = await prisma.review.findUnique({
      where: { taskId_reviewerId: { taskId, reviewerId: req.userId! } },
    });

    if (existing) {
      res.status(400).json({ error: 'Du hast diesen Auftrag bereits bewertet' });
      return;
    }

    const review = await prisma.review.create({
      data: {
        rating,
        comment,
        taskId,
        reviewerId: req.userId!,
        revieweeId,
      },
    });

    // Recalculate average rating
    const stats = await prisma.review.aggregate({
      where: { revieweeId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.user.update({
      where: { id: revieweeId },
      data: {
        averageRating: stats._avg.rating || 0,
        totalRatings: stats._count.rating,
      },
    });

    // Award points for writing a review
    await awardPointsAndCheckBadges(req.userId!, 'REVIEW_GIVEN');

    // Award bonus points if 5-star review
    if (rating === 5) {
      await awardPointsAndCheckBadges(revieweeId, 'FIVE_STAR_RECEIVED');
    }

    res.status(201).json(review);
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Bewertung konnte nicht erstellt werden' });
  }
}

export async function getReviewsForUser(req: AuthRequest, res: Response): Promise<void> {
  try {
    const reviews = await prisma.review.findMany({
      where: { revieweeId: req.params.userId },
      include: {
        reviewer: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
        task: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(reviews);
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Bewertungen konnten nicht geladen werden' });
  }
}
