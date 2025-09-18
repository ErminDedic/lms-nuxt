import jwt from 'jsonwebtoken';
import { H3Event, getCookie, setCookie, deleteCookie } from 'h3';
import { prisma } from './prisma';

const AUTH_COOKIE = 'auth_token';

function getJwtSecret() {
  const secret = useRuntimeConfig().jwtSecret;
  if (!secret) throw createError({ statusCode: 500, statusMessage: 'Missing JWT secret' });
  return secret;
}

export function signUserToken(userId: string) {
  return jwt.sign({ uid: userId }, getJwtSecret(), { expiresIn: '7d' });
}

export function setAuthCookie(event: H3Event, token: string) {
  setCookie(event, AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookie(event: H3Event) {
  deleteCookie(event, AUTH_COOKIE, { path: '/' });
}

export function getUserIdFromEvent(event: H3Event): string | null {
  const token = getCookie(event, AUTH_COOKIE);
  if (!token) return null;
  try {
    const payload = jwt.verify(token, getJwtSecret()) as { uid: string };
    return payload.uid;
  } catch {
    return null;
  }
}

export async function requireUser(event: H3Event) {
  const userId = getUserIdFromEvent(event);
  if (!userId) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  return user;
}