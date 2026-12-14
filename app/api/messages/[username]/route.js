import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

async function other(params) {
  const { username } = await params;
  const [u] = await sql`select id, username, display_name, avatar_key from users where username = ${username}`;
  return u;
}

export async function GET(req, { params }) {
  const me = await currentUser();
  if (!me) return needLogin();
  const u = await other(params);
  if (!u) return json({ error: 'Not found' }, 404);
  await sql`update messages set read_at = now() where sender_id = ${u.id} and recipient_id = ${me.id} and read_at is null`;
  const messages = await sql`select id, body, created_at, sender_id = ${me.id} as mine from messages
    where (sender_id = ${me.id} and recipient_id = ${u.id}) or (sender_id = ${u.id} and recipient_id = ${me.id})
    order by created_at asc limit 500`;
  return json({ user: u, messages });
}

export async function POST(req, { params }) {
  const me = await currentUser();
  if (!me) return needLogin();
  const u = await other(params);
  if (!u || u.id === me.id) return json({ error: 'Not possible' }, 400);
  const body = String((await req.json()).body || '').trim().slice(0, 2000);
  if (!body) return json({ error: 'Empty message' }, 400);
  const [m] = await sql`insert into messages (sender_id, recipient_id, body) values (${me.id}, ${u.id}, ${body}) returning id, body, created_at`;
  return json({ ...m, mine: true }, 201);
}
