import { prisma } from '~/../server/utils/prisma';
import { requireUser } from '~/../server/utils/auth';

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);

  const sessions = await prisma.quizSession.findMany({
    where: { userId: user.id, status: 'completed' },
    select: { categoryId: true, score: true, totalQuestions: true },
  });

  const byCategory = new Map<string, { attempts: number; correct: number; total: number }>();
  for (const s of sessions) {
    const v = byCategory.get(s.categoryId) ?? { attempts: 0, correct: 0, total: 0 };
    v.attempts += 1;
    v.correct += s.score;
    v.total += s.totalQuestions;
    byCategory.set(s.categoryId, v);
  }

  const categories = await prisma.category.findMany({
    select: { id: true, slug: true, title: true },
  });

  const result = categories.map((c) => {
    const v = byCategory.get(c.id) ?? { attempts: 0, correct: 0, total: 0 };
    const pct = v.total ? Math.round((v.correct / v.total) * 100) : 0;
    return { category: c, attempts: v.attempts, correct: v.correct, total: v.total, percent: pct };
  });

  return result;
});