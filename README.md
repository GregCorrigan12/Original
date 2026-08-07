# HOA Manager

A management platform for a portfolio of HOA communities: track compliance
issues, keep on top of due dates (board meetings, inspections, contract
renewals), and pull relevant messages straight out of Gmail into the right
community's record.

## Features

- **Communities** — add or remove HOAs as your portfolio changes. Each one
  tracks its address, unit count, management company, and board contact.
- **Compliance tracking** — log issues per community (architectural,
  landscaping, parking, noise, maintenance...) with priority, status, and due
  dates. A cross-portfolio view lets you filter and triage everything at once.
- **Due dates** — board/annual meetings, inspections, and contract renewals
  per community, with a portfolio-wide upcoming view and overdue highlighting.
- **Gmail import** — sign in with the Google account you run HOA business
  through. Search your inbox from inside the app and import a message into a
  community's record, optionally turning it straight into a compliance issue
  or a due date.

Built with Next.js (App Router), Prisma + SQLite, Auth.js (Google OAuth), and
Tailwind CSS. It's a single-user app: only the email you set as `OWNER_EMAIL`
is allowed to sign in.

## Local setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a Google OAuth client** (needed for sign-in + Gmail import)
   - Go to the [Google Cloud Console](https://console.cloud.google.com/),
     create (or reuse) a project.
   - Under **APIs & Services → Library**, enable the **Gmail API**.
   - Under **APIs & Services → OAuth consent screen**, add yourself as a test
     user (if the app is in Testing mode) and add the scope
     `https://www.googleapis.com/auth/gmail.readonly`.
   - Under **APIs & Services → Credentials**, create an **OAuth client ID**
     of type "Web application".
     - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
       (add your production URL's equivalent when you deploy).
   - Copy the generated Client ID and Client Secret.

3. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Fill in:
   - `AUTH_SECRET` — generate with `npx auth secret`
   - `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` — from step 2
   - `OWNER_EMAIL` — the only Google account allowed to sign in
   - `DATABASE_URL` — defaults to a local SQLite file, no changes needed

4. **Set up the database**

   ```bash
   npx prisma migrate dev --name init
   ```

5. **Run it**

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000`, sign in with your Google account, and add
   your first community.

## Notes on Gmail access

The app requests the `gmail.readonly` scope, so it can search and read
message metadata/snippets but never sends, deletes, or modifies anything in
your mailbox. Tokens are stored in the local database and refreshed
automatically.

## Deploying

SQLite is a single file (`prisma/dev.db`), which is fine for a single-user
app as long as your host gives you a persistent disk (a small VPS, Fly.io
volume, Railway volume, etc.). If you deploy somewhere with an ephemeral
filesystem (e.g. Vercel), point `DATABASE_URL` at a hosted Postgres instance
instead and change the `provider` in `prisma/schema.prisma` from `sqlite` to
`postgresql`, then re-run `npx prisma migrate dev`.

Remember to update the Google OAuth client's authorized redirect URI to your
production domain once deployed.
