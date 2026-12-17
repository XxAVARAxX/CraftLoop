import { q } from './db';

const SELECT = `
  select p.id, p.media_key, p.media_type, p.caption, p.tags, p.created_at, p.edit, p.thumb_key, p.sound_key, p.category,
    u.id as user_id, u.username, u.display_name, u.avatar_key,
    (select count(*)::int from likes where post_id = p.id) as likes,
    (select count(*)::int from comments where post_id = p.id) as comments,
    (select count(*)::int from saves where post_id = p.id) as saves,
    exists(select 1 from likes where post_id = p.id and user_id = $1) as liked,
    exists(select 1 from saves where post_id = p.id and user_id = $1) as saved,
    exists(select 1 from follows where follower_id = $1 and following_id = u.id) as following
  from posts p join users u on u.id = p.user_id
  where p.media_key is not null and not coalesce(p.hidden, false) and not coalesce(u.banned, false)
    and u.id not in (select blocked_id from blocks where blocker_id = $1 union select blocker_id from blocks where blocked_id = $1)`;

export async function listPosts(me, { feed, user, saved, liked, q: search, tag, id, category, sound } = {}) {
  const meId = me?.id || 0;
  const params = [meId];
  let where = '';
  let order = 'p.created_at desc';
  const add = v => { params.push(v); return '$' + params.length; };

  if (feed === 'following') where += ' and u.id in (select following_id from follows where follower_id = $1)';
  if (user) where += ` and u.username = ${add(user)}`;
  if (saved) { where += ' and p.id in (select post_id from saves where user_id = $1)'; }
  if (liked) { where += ' and p.id in (select post_id from likes where user_id = $1)'; }
  if (tag) where += ` and ${add(tag.toLowerCase())} = any(p.tags)`;
  if (search) {
    const s = add('%' + search.toLowerCase().replace(/^#/, '') + '%');
    where += ` and (lower(p.caption) like ${s} or array_to_string(p.tags, ' ') like ${s} or u.username like ${s})`;
  }
  if (category) { const c = add(category); where += ` and (p.category = ${c} or ${c} = any(p.tags) or (p.category is null and ${c} = any(u.categories)))`; }
  if (id) where += ` and p.id = ${add(Number(id))}`;
  if (sound) {
    const sv = add(sound), m = /^post:(\d+)$/.exec(sound);
    where += ` and (p.edit->'music'->>'id' = ${sv}${m ? ` or p.id = ${add(Number(m[1]))}` : ''})`;
    order = 'p.created_at asc';
  }
  if (feed === 'foryou' || feed === 'trending') {
    order = `((select count(*) from likes where post_id = p.id) * 2 + (select count(*) from comments where post_id = p.id) * 3 + 1)
      / power(extract(epoch from now() - p.created_at) / 3600 + 2, 1.3) desc, p.created_at desc`;
  }
  return q(`${SELECT} ${where} order by ${order} limit 60`, params);
}
