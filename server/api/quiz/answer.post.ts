import { readBody } from 'h3';
import { prisma } from '~/../server/utils/prisma';
import { requireUser } from '~/../server/utils/auth';

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const { sessionId, questionId, selectedIndex } = await readBody<{ sessionId: string; questionId: string; selectedIndex: number }>(event);
  if (!sessionId || !questionId || selectedIndex == null) throw createError({ statusCode: 400, statusMessage: 'Missing fields' });

  const session = await prisma.quizSession.findUnique({ where: { id: sessionId } });
  if (!session || session.userId !== user.id) throw createError({ statusCode: 404, statusMessage: 'Session not found' });

  const question = await prisma.question.findUnique({ where: { id: questionId } });
  if (!question || question.sessionId !== sessionId) throw createError({ statusCode: 404, statusMessage: 'Question not found' });

  if (await prisma.userAnswer.findUnique({ where: { questionId } })) {
    throw createError({ statusCode: 409, statusMessage: 'Already answered' });
  }

  const isCorrect = Number(selectedIndex) === question.correctIndex;

  await prisma.userAnswer.create({
    data: {
      questionId,
      selectedIndex: Number(selectedIndex),
      isCorrect,
    },
  });

  if (isCorrect) {
    await prisma.quizSession.update({ where: { id: sessionId }, data: { score: { increment: 1 } } });
  }

  const next = await prisma.question.findFirst({
    where: { sessionId, userAnswer: null },
    orderBy: { order: 'asc' },
    select: { id: true, prompt: true, choice0: true, choice1: true, choice2: true, choice3: true, correctIndex: true, order: true },
  });

  const updated = await prisma.quizSession.findUnique({ where: { id: sessionId } });

  if (!next) {
    if (updated && updated.status !== 'completed') {
      await prisma.quizSession.update({ where: { id: sessionId }, data: { status: 'completed', completedAt: new Date() } });
    }
    return { done: true, score: updated?.score ?? 0, total: updated?.totalQuestions ?? 0 };
  }

  return { done: false, question: next, score: updated?.score ?? 0 };
});