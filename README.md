# EPIC SONGS — starter frontend

A React + Vite starter for the EPIC SONGS platform. It includes the first visual layout, Supabase email/password signup and sign-in, password reset, and a basic tracks list connection.

## Run locally
1. Install Node.js (LTS).
2. Open this folder in a terminal.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. In `.env`, paste the Supabase **Project URL** and **Publishable key**.
6. Run `npm run dev` and open the local address shown in the terminal.

## Supabase setup
Project URL is already filled in `.env.example`. Get the publishable key from Supabase Dashboard → Project Settings → API Keys. Use the publishable key only; never put a `service_role` or secret key in browser code.

The first track query expects the `tracks` table to have `created_at`, `title`, and optionally `artist_name` and `cover_url` fields. If your actual table uses different column names, adjust `src/App.jsx` after checking the table schema.

## Important current limitations
- The cards are an initial design; playback, uploads, likes, comments, voting, chat, EP Card payments and admin tools are not wired yet.
- Supabase Auth email confirmation follows the settings/templates configured in your Supabase project. The UI currently supports standard email confirmation, not a custom numeric OTP screen.
- Do not accept payment screenshots as proof of settled payment without manual admin verification. Do not store secret keys in this frontend.
- The pricing beyond the $100 weekly and $200 two-week plans needs your confirmation before it is displayed as final pricing.
