# Aestheticali Spa

A Next.js 16 App Router site with a local SQLite database, Drizzle ORM, and a small owner dashboard. Next.js 16 is used because it is the version in the existing project scaffold; the app follows the App Router patterns requested in the brief.

## Local setup

1. Install dependencies: `pnpm install`
2. Copy `.env.example` to `.env.local` and set a unique `SESSION_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (12+ characters).
3. Initialize tables and starter public content: `pnpm db:migrate`
4. Create/update the owner login: `pnpm db:seed`
5. Start the site: `pnpm dev`

Visit `/admin` to sign in. Use the location panel to add Egypt (or another location) and make it active. The public header, contact links, footer, and LocalBusiness structured data use the selected profile.

SQLite lives at `./data/app.db`. Starter service and offer content is inserted when the schema is first initialized. Booking always links out to GlossGenius; no appointment or payment data is collected by this app.

## Backups

`pnpm db:backup` makes a consistent SQLite backup and a compressed uploads archive in `./backups`, pruning backups older than 30 days. For daily backups on a Linux host, schedule `cd /path/to/app && pnpm db:backup` with cron and copy backups to a separate storage location. Install the `sqlite3` CLI on the host.

## Deployment

This app uses a local SQLite file and local upload storage. Deploy it to a VPS, Railway, or Fly.io with a persistent volume mounted for the project data and uploads. Keep `data/app.db`, `public/uploads`, and backups on persistent storage; configure the host to run database setup and the Next.js start command. Do not deploy this setup to Vercel/serverless functions: ephemeral filesystems and multiple instances do not provide reliable shared SQLite writes. For a Vercel deployment, replace SQLite/local uploads with hosted database and object storage services.

Set `SESSION_SECRET` and the owner credentials as deployment secrets. Never commit `.env.local` or production secrets.
