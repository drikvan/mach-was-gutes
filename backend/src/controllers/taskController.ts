import { Response } from 'express';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth';

export async function createTask(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { title, description, category, type, price, zipCode, latitude, longitude } = req.body;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        category,
        type: type || 'FREE',
        price: type === 'PAID' ? price : null,
        zipCode,
        latitude,
        longitude,
        creatorId: req.userId!,
      },
      include: {
        creator: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, averageRating: true } },
      },
    });

    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Auftrag konnte nicht erstellt werden' });
  }
}

export async function getTasks(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { category, type, zipCode, status } = req.query;

    const where: any = {};
    if (category) where.category = category;
    if (type) where.type = type;
    if (zipCode) where.zipCode = zipCode;
    if (status) where.status = status;
    else where.status = 'OPEN';

    const tasks = await prisma.task.findMany({
      where,
      include: {
        creator: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, averageRating: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Aufträge konnten nicht geladen werden' });
  }
}

export async function getTask(req: AuthRequest, res: Response): Promise<void> {
  try {
    const task = await prisma.task.findUnique({
      where: { id: req.params.taskId },
      include: {
        creator: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, averageRating: true } },
        helper: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, averageRating: true } },
        reviews: {
          include: { reviewer: { select: { id: true, firstName: true, lastName: true } } },
        },
      },
    });

    if (!task) {
      res.status(404).json({ error: 'Auftrag nicht gefunden' });
      return;
    }

    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ error: 'Auftrag konnte nicht geladen werden' });
  }
}

export async function acceptTask(req: AuthRequest, res: Response): Promise<void> {
  try {
    const task = await prisma.task.findUnique({ where: { id: req.params.taskId } });

    if (!task) {
      res.status(404).json({ error: 'Auftrag nicht gefunden' });
      return;
    }

    if (task.status !== 'OPEN') {
      res.status(400).json({ error: 'Auftrag ist nicht mehr verfügbar' });
      return;
    }

    if (task.creatorId === req.userId) {
      res.status(400).json({ error: 'Du kannst deinen eigenen Auftrag nicht annehmen' });
      return;
    }

    const updated = await prisma.task.update({
      where: { id: req.params.taskId },
      data: { helperId: req.userId, status: 'ASSIGNED' },
      include: {
        creator: { select: { id: true, firstName: true, lastName: true } },
        helper: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Accept task error:', error);
    res.status(500).json({ error: 'Auftrag konnte nicht angenommen werden' });
  }
}

export async function completeTask(req: AuthRequest, res: Response): Promise<void> {
  try {
    const task = await prisma.task.findUnique({ where: { id: req.params.taskId } });

    if (!task) {
      res.status(404).json({ error: 'Auftrag nicht gefunden' });
      return;
    }

    if (task.creatorId !== req.userId && task.helperId !== req.userId) {
      res.status(403).json({ error: 'Keine Berechtigung' });
      return;
    }

    if (task.status !== 'ASSIGNED' && task.status !== 'IN_PROGRESS') {
      res.status(400).json({ error: 'Auftrag kann nicht abgeschlossen werden' });
      return;
    }

    const updated = await prisma.task.update({
      where: { id: req.params.taskId },
      data: { status: 'COMPLETED' },
      include: {
        creator: { select: { id: true, firstName: true, lastName: true } },
        helper: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({ error: 'Auftrag konnte nicht abgeschlossen werden' });
  }
}

export async function getMyTasks(req: AuthRequest, res: Response): Promise<void> {
  try {
    const tasks = await prisma.task.findMany({
      where: {
        OR: [{ creatorId: req.userId }, { helperId: req.userId }],
      },
      include: {
        creator: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
        helper: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(tasks);
  } catch (error) {
    console.error('My tasks error:', error);
    res.status(500).json({ error: 'Aufträge konnten nicht geladen werden' });
  }
}
