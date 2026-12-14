import { sql, getPosts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json(await getPosts());
}

export async function POST(req) {
  if (!sql) return Response.json({ error: 'Database not connected' }, { status: 503 });
  const { video_url, caption, tags } = await req.json();
  if (!video_url) return Response.json({ error: 'Video link is required' }, { status: 400 });
  const tagList = (tags || '').split(/[\s,#]+/).filter(Boolean);
  const [user] = await sql`select id from users where username = 'craftloop'`;
  const [post] = await sql`
    insert into posts (user_id, video_url, caption, tags)
    values (${user.id}, ${video_url}, ${caption || ''}, ${tagList}) returning id`;
  return Response.json(post, { status: 201 });
}
