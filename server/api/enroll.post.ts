import { readBody } from 'h3';
import { prisma } from '~/../server/utils/prisma';
import { requireUser } from '~/../server/utils/auth';

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const { categoryId } = await readBody<{ categoryId: string }>(event);
  if (!categoryId) throw createError({ statusCode: 400, statusMessage: 'categoryId required' });

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw createError({ statusCode: 404, statusMessage: 'Category not found' });

  await prisma.enrollment.upsert({
    where: { userId_categoryId: { userId: user.id, categoryId } },
    update: {},
    create: { userId: user.id, categoryId },
  });

  return { ok: true };
});