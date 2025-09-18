import { readBody } from 'h3';
import bcrypt from 'bcrypt';
import { prisma } from '~/../server/utils/prisma';
import { setAuthCookie, signUserToken } from '~/../server/utils/auth';

export default defineEventHandler(async (event) => {
  const { email, password } = await readBody<{ email: string; password: string }>(event);
  if (!email || !password) throw createError({ statusCode: 400, statusMessage: 'Email and password required' });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' });

  const token = signUserToken(user.id);
  setAuthCookie(event, token);

  return { id: user.id, email: user.email };
});
