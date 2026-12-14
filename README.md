# CraftLoop

TikTok-style app for crafts and art. Next.js + Neon Postgres + Neon Object Storage.

## Features

- Accounts: sign up, log in, log out, change password, delete account
- Feed: full-screen swipe, Following / For You tabs, like (double-tap too), comment, save, share, follow
- Post: in-app camera (photo and video up to 60 s, flip camera) or pick from the gallery
- Discover: search makers, crafts and #tags, trending grid
- Inbox: direct messages and activity (likes, comments, new followers)
- Profile: posts, saved and liked tabs, followers and following lists
- Settings: photo, name, username, bio, theme (system, dark, light)

## Run locally

```bash
npm install
# .env.local
DATABASE_URL=postgresql://...
# Optional: Neon Object Storage. Without these, uploads are stored in ./uploads
AWS_ENDPOINT_URL_S3=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=eu-central-1
S3_BUCKET=media
npm run build && npm start
```

Tables are created automatically on first request.
