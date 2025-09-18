import { readBody } from 'h3';
import bcrypt from 'bcrypt';
import { prisma } from '~/../server/utils/prisma';
import { setAuthCookie, signUserToken } from '~/../server/utils/auth';

export default defineEventHandler(async (event) => {
  const { email, password } = await readBody<{ email: string; password: string }>(event);
  if (!email || !password) throw createError({ statusCode: 400, statusMessage: 'Email and password required' });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw createError({ statusCode: 409, statusMessage: 'Email already registered' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, passwordHash } });

  const token = signUserToken(user.id);
  setAuthCookie(event, token);

  return { id: user.id, email: user.email };
});