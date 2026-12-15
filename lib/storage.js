import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { mkdir, writeFile, readFile, unlink } from 'fs/promises';
import path from 'path';
import { randomBytes } from 'crypto';

const useS3 = !!process.env.AWS_ENDPOINT_URL_S3;
const bucket = process.env.S3_BUCKET || 'media';
const localDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');

const s3 = useS3 ? new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY },
  forcePathStyle: true,
}) : null;

const EXT = { 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/webm': 'weba', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/heic': 'heic' };

export const MAX_BYTES = 100 * 1024 * 1024;

export function kindOf(type) {
  if (type?.startsWith('video/')) return 'video';
  if (type?.startsWith('image/')) return 'image';
  return null;
}

export async function saveUpload(file, prefix) {
  const type = (file.type || '').split(';')[0];
  const key = `${prefix}/${Date.now()}-${randomBytes(6).toString('hex')}.${EXT[type] || 'bin'}`;
  const body = Buffer.from(await file.arrayBuffer());
  if (useS3) {
    await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: type }));
  } else {
    const full = path.join(localDir, key);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, body);
    await writeFile(full + '.type', type);
  }
  return key;
}

export async function deleteUpload(key) {
  if (!key) return;
  try {
    if (useS3) await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    else { await unlink(path.join(localDir, key)); await unlink(path.join(localDir, key) + '.type'); }
  } catch {}
}

export async function mediaResponse(key) {
  if (key.includes('..')) return new Response('Not found', { status: 404 });
  if (useS3) {
    const url = await getSignedUrl(s3, new GetObjectCommand({ Bucket: bucket, Key: key }), { expiresIn: 6 * 3600 });
    return new Response(null, { status: 302, headers: { Location: url, 'Cache-Control': 'private, max-age=18000' } });
  }
  try {
    const full = path.join(localDir, key);
    const [data, type] = await Promise.all([readFile(full), readFile(full + '.type', 'utf8')]);
    return new Response(data, { headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=3600' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
