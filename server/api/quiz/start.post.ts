import { readBody } from 'h3';
import { prisma } from '~/../server/utils/prisma';
import { requireUser } from '~/../server/utils/auth';
import { generateQuestionsForCategory } from '~/../server/utils/groq';

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const { categoryId, numQuestions = 5 } = await readBody<{ categoryId: string; numQuestions?: number }>(event);
  if (!categoryId) throw createError({ statusCode: 400, statusMessage: 'categoryId required' });

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw createError({ statusCode: 404, statusMessage: 'Category not found' });

  const enrollment = await prisma.enrollment.findUnique({ where: { userId_categoryId: { userId: user.id, categoryId } } });
  if (!enrollment) throw createError({ statusCode: 403, statusMessage: 'Enroll in category first' });

  const session = await prisma.quizSession.create({
    data: {
      userId: user.id,
      categoryId,
      totalQuestions: numQuestions,
    },
  });

  const generated = await generateQuestionsForCategory(category.title, numQuestions);

  await prisma.$transaction(
    generated.map((q, idx) =>
      prisma.question.create({
        data: {
          sessionId: session.id,
          prompt: q.prompt,
          choice0: q.choices[0],
          choice1: q.choices[1],
          choice2: q.choices[2],
          choice3: q.choices[3],
          correctIndex: q.correctIndex,
          order: idx,
        },
      })
    )
  );

  const first = await prisma.question.findFirst({
    where: { sessionId: session.id },
    orderBy: { order: 'asc' },
    select: {
      id: true, prompt: true, choice0: true, choice1: true, choice2: true, choice3: true, correctIndex: true, order: true,
    },
  });

  return { sessionId: session.id, question: first };
});