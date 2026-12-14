create table if not exists users (
  id serial primary key,
  username text unique not null,
  avatar_url text,
  bio text,
  created_at timestamptz default now()
);

create table if not exists posts (
  id serial primary key,
  user_id int references users(id) on delete cascade,
  video_url text not null,
  caption text,
  tags text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists likes (
  user_id int references users(id) on delete cascade,
  post_id int references posts(id) on delete cascade,
  primary key (user_id, post_id)
);

create table if not exists comments (
  id serial primary key,
  user_id int references users(id) on delete cascade,
  post_id int references posts(id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
);

create table if not exists saves (
  user_id int references users(id) on delete cascade,
  post_id int references posts(id) on delete cascade,
  primary key (user_id, post_id)
);

insert into users (username) values ('craftloop') on conflict do nothing;
