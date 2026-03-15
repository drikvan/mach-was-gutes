import prisma from '../prismaClient';

const POINT_VALUES: Record<string, number> = {
  TASK_COMPLETED: 10,
  REVIEW_GIVEN: 5,
  FIVE_STAR_RECEIVED: 3,
};

const BADGE_DEFINITIONS = [
  { name: 'Ersthelfer', description: 'Ersten Auftrag abgeschlossen', criteria: 'TASK_COMPLETED', threshold: 1, iconUrl: null },
  { name: 'Fleißig', description: '5 Aufträge abgeschlossen', criteria: 'TASK_COMPLETED', threshold: 5, iconUrl: null },
  { name: 'Held der Nachbarschaft', description: '25 Aufträge abgeschlossen', criteria: 'TASK_COMPLETED', threshold: 25, iconUrl: null },
  { name: 'Top-Bewerter', description: '10 Bewertungen abgegeben', criteria: 'REVIEW_GIVEN', threshold: 10, iconUrl: null },
  { name: 'Superstar', description: '10 Fünf-Sterne-Bewertungen erhalten', criteria: 'FIVE_STAR_RECEIVED', threshold: 10, iconUrl: null },
  { name: 'Punktesammler', description: '100 Punkte gesammelt', criteria: 'POINTS_TOTAL', threshold: 100, iconUrl: null },
];

export async function seedBadges(): Promise<void> {
  for (const def of BADGE_DEFINITIONS) {
    await prisma.badge.upsert({
      where: { name: def.name },
      update: { description: def.description, criteria: def.criteria, threshold: def.threshold },
      create: def,
    });
  }
  console.log('Badges seeded');
}

export async function awardPointsAndCheckBadges(userId: string, action: string): Promise<void> {
  const points = POINT_VALUES[action] || 0;

  if (points > 0) {
    await prisma.user.update({
      where: { id: userId },
      data: { points: { increment: points } },
    });
  }

  // Check badge eligibility
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { badges: true },
  });

  if (!user) return;

  const allBadges = await prisma.badge.findMany();

  for (const badge of allBadges) {
    // Skip if user already has this badge
    if (user.badges.some((ub) => ub.badgeId === badge.id)) continue;

    let count = 0;

    switch (badge.criteria) {
      case 'TASK_COMPLETED':
        count = await prisma.task.count({
          where: { helperId: userId, status: 'COMPLETED' },
        });
        break;
      case 'REVIEW_GIVEN':
        count = await prisma.review.count({ where: { reviewerId: userId } });
        break;
      case 'FIVE_STAR_RECEIVED':
        count = await prisma.review.count({ where: { revieweeId: userId, rating: 5 } });
        break;
      case 'POINTS_TOTAL':
        count = user.points + points;
        break;
    }

    if (count >= badge.threshold) {
      await prisma.userBadge.create({
        data: { userId, badgeId: badge.id },
      });
      console.log(`Badge "${badge.name}" awarded to user ${userId}`);
    }
  }
}
