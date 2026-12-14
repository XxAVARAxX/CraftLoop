import { neon } from '@neondatabase/serverless';
import { readFileSync } from 'fs';

const url = process.env.DATABASE_URL;
if (!url) { console.error('Set DATABASE_URL first (see .env.example)'); process.exit(1); }
const sql = neon(url);
const statements = readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8')
  .split(';').map(s => s.trim()).filter(Boolean);
for (const s of statements) await sql.query(s);
console.log('Database ready');
