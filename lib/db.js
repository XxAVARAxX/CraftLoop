import pg from 'pg';

const url = process.env.DATABASE_URL;
const g = globalThis;

function makePool() {
  const u = new URL(url);
  const local = ['localhost', '127.0.0.1'].includes(u.hostname);
  u.search = '';
  return new pg.Pool({ connectionString: u.toString(), ssl: local ? false : true, max: 5 });
}

export const pool = url ? (g.__clPool ||= makePool()) : null;

const SCHEMA = `
create table if not exists users (id serial primary key, username text unique not null, created_at timestamptz default now());
alter table users add column if not exists display_name text;
alter table users add column if not exists email text;
alter table users add column if not exists password_hash text;
alter table users add column if not exists bio text;
alter table users add column if not exists avatar_url text;
alter table users add column if not exists avatar_key text;
alter table users add column if not exists theme text default 'system';
create unique index if not exists users_email_key on users (lower(email));
create table if not exists sessions (token text primary key, user_id int references users(id) on delete cascade, created_at timestamptz default now());
create table if not exists posts (id serial primary key, user_id int references users(id) on delete cascade, caption text, tags text[] default '{}', created_at timestamptz default now());
alter table posts add column if not exists video_url text;
alter table posts alter column video_url drop not null;
alter table posts add column if not exists media_key text;
alter table posts add column if not exists media_type text default 'video';
create table if not exists likes (user_id int references users(id) on delete cascade, post_id int references posts(id) on delete cascade, primary key (user_id, post_id));
alter table likes add column if not exists created_at timestamptz default now();
create table if not exists saves (user_id int references users(id) on delete cascade, post_id int references posts(id) on delete cascade, primary key (user_id, post_id));
alter table saves add column if not exists created_at timestamptz default now();
create table if not exists comments (id serial primary key, user_id int references users(id) on delete cascade, post_id int references posts(id) on delete cascade, body text not null, created_at timestamptz default now());
create table if not exists follows (follower_id int references users(id) on delete cascade, following_id int references users(id) on delete cascade, created_at timestamptz default now(), primary key (follower_id, following_id));
create table if not exists messages (id serial primary key, sender_id int references users(id) on delete cascade, recipient_id int references users(id) on delete cascade, body text not null, created_at timestamptz default now(), read_at timestamptz);
create index if not exists messages_pair on messages (sender_id, recipient_id, created_at);
create index if not exists posts_user on posts (user_id, created_at);
alter table posts add column if not exists hidden boolean default false;
alter table posts add column if not exists edit jsonb;
alter table posts add column if not exists thumb_key text;
alter table posts add column if not exists sound_key text;
alter table users add column if not exists banned boolean default false;
alter table users add column if not exists terms_accepted_at timestamptz;
alter table users add column if not exists phone text;
alter table users add column if not exists links jsonb default '[]';
alter table users add column if not exists lang text default 'en';
alter table users add column if not exists coins int not null default 0;
alter table users alter column coins set default 0;
alter table users add column if not exists categories text[] default '{}';
alter table posts add column if not exists category text;
create table if not exists gifts (id serial primary key, sender_id int references users(id) on delete set null, receiver_id int references users(id) on delete cascade,
  post_id int references posts(id) on delete set null, amount int not null check (amount > 0), opened_at timestamptz, created_at timestamptz default now());
alter table comments add column if not exists gift_id int references gifts(id) on delete set null;
create table if not exists blocks (blocker_id int references users(id) on delete cascade, blocked_id int references users(id) on delete cascade, created_at timestamptz default now(), primary key (blocker_id, blocked_id));
create table if not exists reports (id serial primary key, reporter_id int references users(id) on delete set null, target_type text not null, target_id int not null, reason text not null, details text, status text default 'open', created_at timestamptz default now());
create table if not exists camera_logs (id serial primary key, user_id int, info jsonb, created_at timestamptz default now());
create table if not exists coin_purchases (session_id text primary key, user_id int references users(id) on delete set null, coins int not null, amount_cents int not null, provider text default 'stripe', created_at timestamptz default now());
create unique index if not exists reports_once on reports (reporter_id, target_type, target_id) where status = 'open';
`;

function ready() {
  if (!pool) throw new Error('DATABASE_URL is not set');
  return (g.__clSchema ||= pool.query(SCHEMA).catch(e => { g.__clSchema = null; throw e; }));
}

export async function q(text, params = []) {
  await ready();
  return (await pool.query(text, params)).rows;
}

export function sql(strings, ...vals) {
  const text = strings[0] + vals.map((v, i) => '$' + (i + 1) + strings[i + 1]).join('');
  return q(text, vals);
}
