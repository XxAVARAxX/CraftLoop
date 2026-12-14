# CraftLoop

TikTok-style app for crafts and art. Built with Next.js and Neon.

## Start

```bash
npm install
cp .env.example .env.local   # paste your Neon DATABASE_URL
npm run db:setup             # creates the tables
npm run dev
```

Open http://localhost:3000. Without a database it shows sample posts.

## Structure

- `app/page.js` – full-screen video feed
- `components/Feed.js` – swipe feed, like, comment, save, share, double-tap heart
- `components/BottomNav.js` – Home, Discover, +, Inbox, Profile
- `app/api/posts` – posts and likes API
- `db/schema.sql` – users, posts, likes, comments, saves

Colors: orange `#FF6B3D`, yellow `#FFC93C`, mint `#3DD6C4`. Dark and light mode follow the phone setting.
