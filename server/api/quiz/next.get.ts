import { prisma } from '~/../server/utils/prisma';
import { requireUser } from '~/../server/utils/auth';

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const sessionId = getQuery(event).sessionId as string;
  if (!sessionId) throw createError({ statusCode: 400, statusMessage: 'sessionId required' });

  const session = await prisma.quizSession.findUnique({ where: { id: sessionId } });
  if (!session || session.userId !== user.id) throw createError({ statusCode: 404, statusMessage: 'Session not found' });

  const next = await prisma.question.findFirst({
    where: { sessionId, userAnswer: null },
    orderBy: { order: 'asc' },
    select: {
      id: true, prompt: true, choice0: true, choice1: true, choice2: true, choice3: true, correctIndex: true, order: true,
    },
  });

  if (!next) {
    if (session.status !== 'completed') {
      await prisma.quizSession.update({ where: { id: sessionId }, data: { status: 'completed', completedAt: new Date() } });
    }
    return { done: true, score: session.score, total: session.totalQuestions };
  }

  return { done: false, question: next };
});