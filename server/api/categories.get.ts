import { prisma } from '~/../server/utils/prisma';

export default defineEventHandler(async () => {
  const categories = await prisma.category.findMany({
    orderBy: { title: 'asc' },
    select: { id: true, slug: true, title: true, description: true },
  });
  return categories;
});