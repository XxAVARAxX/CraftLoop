import Feed from '@/components/Feed';
import { getPosts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const posts = await getPosts();
  return <Feed posts={posts} />;
}
