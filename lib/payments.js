import Stripe from 'stripe';
import { sql } from './db';

// 10 coins = $1, sold at face value.
export const PACKS = [50, 100, 250, 500, 1000, 2500];
export const centsFor = coins => coins * 10;

export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  return key ? new Stripe(key) : null;
}

// Idempotent: a Checkout session can only ever credit coins once.
export async function creditSession(s) {
  if (!s || s.payment_status !== 'paid') return null;
  const userId = Number(s.metadata?.user_id), coins = Number(s.metadata?.coins);
  if (!userId || !coins || s.amount_total !== centsFor(coins)) return null;
  const rows = await sql`with p as (
      insert into coin_purchases (session_id, user_id, coins, amount_cents) values (${s.id}, ${userId}, ${coins}, ${s.amount_total})
      on conflict do nothing returning user_id, coins)
    update users set coins = users.coins + p.coins from p where users.id = p.user_id returning users.coins`;
  return rows[0] || null;
}
