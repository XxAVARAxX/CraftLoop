import { mediaResponse } from '@/lib/storage';

export async function GET(req, { params }) {
  const { key } = await params;
  return mediaResponse(key.map(decodeURIComponent).join('/'));
}
