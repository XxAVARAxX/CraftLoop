import { neon } from '@neondatabase/serverless';

export const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;

export const samplePosts = [
  { id: 1, username: 'clay.studio', caption: 'Throwing a clay vase from start to finish', tags: ['pottery', 'clay'], video_url: '', likes: 1240, comments: 86, color: '#7a4a32' },
  { id: 2, username: 'knotty.yarn', caption: 'Chunky knit blanket in one evening', tags: ['knitting', 'cozy'], video_url: '', likes: 892, comments: 41, color: '#3a5a52' },
  { id: 3, username: 'woodloop', caption: 'Hand-carved spoon from a cherry branch', tags: ['woodwork'], video_url: '', likes: 2310, comments: 120, color: '#5a4630' },
];

export async function getPosts() {
  if (!sql) return samplePosts;
  try {
    const rows = await sql`
      select p.id, p.video_url, p.caption, p.tags, u.username,
        (select count(*)::int from likes l where l.post_id = p.id) as likes,
        (select count(*)::int from comments c where c.post_id = p.id) as comments
      from posts p join users u on u.id = p.user_id
      order by p.created_at desc limit 50`;
    return rows.length ? rows : samplePosts;
  } catch (e) {
    console.error(e);
    return samplePosts;
  }
}
