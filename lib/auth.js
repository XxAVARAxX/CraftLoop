import { cookies } from 'next/headers';
import { randomBytes, scrypt as _scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { sql } from './db';

const scrypt = promisify(_scrypt);
const COOKIE = 'cl_session';

export async function hashPassword(pw) {
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(pw, salt, 64);
  return `${salt}:${key.toString('hex')}`;
}

export async function checkPassword(pw, stored) {
  if (!stored) return false;
  const [salt, hex] = stored.split(':');
  const key = await scrypt(pw, salt, 64);
  return timingSafeEqual(key, Buffer.from(hex, 'hex'));
}

export async function startSession(userId) {
  const token = randomBytes(32).toString('hex');
  await sql`insert into sessions (token, user_id) values (${token}, ${userId})`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await sql`delete from sessions where token = ${token}`;
  jar.delete(COOKIE);
}

export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [u] = await sql`
    select u.id, u.username, u.display_name, u.email, u.bio, u.avatar_key, u.theme, u.phone, u.links, u.lang, u.categories
    from sessions s join users u on u.id = s.user_id where s.token = ${token} and not coalesce(u.banned, false)`;
  if (!u) return null;
  return { ...u, is_admin: isAdmin(u.username) };
}

export const USERNAME_RE = /^[a-z0-9._]{3,24}$/;

export function json(data, status = 200) {
  return Response.json(data, { status });
}

export function needLogin() {
  return json({ error: 'Log in first' }, 401);
}

export function isAdmin(username) {
  return (process.env.ADMIN_USERNAMES || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).includes(username);
}

export const BLOCKED_SQL = (me, col) =>
  `${col} not in (select blocked_id from blocks where blocker_id = ${me} union select blocker_id from blocks where blocked_id = ${me})`;
