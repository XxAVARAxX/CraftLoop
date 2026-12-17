import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GDPR data copy: everything Forge stores about the signed-in person, as JSON.
export async function GET() {
  const me = await currentUser();
  if (!me) return needLogin();
  const [account] = await sql`select username, display_name, email, phone, bio, links, theme, lang, created_at, terms_accepted_at from users where id = ${me.id}`;
  const data = {
    exported_at: new Date().toISOString(),
    account,
    posts: await sql`select id, media_type, caption, tags, edit, created_at from posts where user_id = ${me.id} order by created_at`,
    comments: await sql`select post_id, body, created_at from comments where user_id = ${me.id} order by created_at`,
    likes: await sql`select post_id, created_at from likes where user_id = ${me.id}`,
    saves: await sql`select post_id, created_at from saves where user_id = ${me.id}`,
    following: await sql`select u.username, f.created_at from follows f join users u on u.id = f.following_id where f.follower_id = ${me.id}`,
    followers: await sql`select u.username, f.created_at from follows f join users u on u.id = f.follower_id where f.following_id = ${me.id}`,
    blocked: await sql`select u.username from blocks b join users u on u.id = b.blocked_id where b.blocker_id = ${me.id}`,
    messages: await sql`select case when m.sender_id = ${me.id} then 'sent' else 'received' end as direction,
      u.username as with_user, m.body, m.created_at from messages m join users u on u.id = case when m.sender_id = ${me.id} then m.recipient_id else m.sender_id end
      where m.sender_id = ${me.id} or m.recipient_id = ${me.id} order by m.created_at`,
  };
  return new Response(JSON.stringify(data, null, 2), {
    headers: { 'Content-Type': 'application/json', 'Content-Disposition': `attachment; filename="forge-data-${me.username}.json"` },
  });
}
