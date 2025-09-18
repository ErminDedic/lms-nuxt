import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { slug: 'javascript', title: 'JavaScript', description: 'JS basics and beyond' },
    { slug: 'python', title: 'Python', description: 'Python fundamentals' },
    { slug: 'math', title: 'Mathematics', description: 'General math concepts' },
    { slug: 'history', title: 'History', description: 'World history topics' },
  ];
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      create: cat,
      update: {},
    });
  }
  console.log('Seeded categories');
}

main().finally(() => prisma.$disconnect());