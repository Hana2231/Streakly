# Habit Tracker

A full-stack app to track daily habits, see streaks, and view the last 7 days at a glance.

**Stack:** React (Vite) · Tailwind CSS · Node.js + Express · PostgreSQL · Clerk authentication

## Features
- Sign up / log in with Clerk (prebuilt UI, session management, profile menu)
- Backend routes protected by verifying the Clerk session token
- Add, delete, and check off habits daily
- Automatic streak calculation
- Last-7-days progress view per habit
- Dark mode

## Run locally

### 0. Clerk
1. Create a free app at https://dashboard.clerk.com
2. Open **API keys** and copy the Publishable key and Secret key

### 1. Database (PostgreSQL + DBeaver)
1. Install PostgreSQL (https://www.postgresql.org/download/). Remember the password you set for the `postgres` user. Default port: 5432.
2. Open DBeaver -> **Database** -> **New Database Connection** -> **PostgreSQL**.
   - Host: `localhost`, Port: `5432`, Database: `postgres`, Username: `postgres`, Password: your password.
   - Click **Test Connection** (let DBeaver download the driver if asked), then **Finish**.
3. Create the project database: right-click the connection -> **SQL Editor** -> **New SQL script**, run:
   ```sql
   CREATE DATABASE habit_tracker;
   ```
   Then right-click **Databases** -> **Refresh**.
4. Put the connection string in `server/.env`:
   ```
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/habit_tracker
   ```
5. Start the server: the tables (`habits`, `logs`) are created automatically. In DBeaver, open `habit_tracker` -> `Schemas` -> `public` -> `Tables` and refresh to see them.

### 2. Backend
```bash
cd server
npm install
cp .env.example .env   # fill CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY, DATABASE_URL
npm run dev
```
Runs on http://localhost:4000

### 3. Frontend
```bash
cd client
npm install
cp .env.example .env   # fill VITE_CLERK_PUBLISHABLE_KEY
npm run dev
```
Runs on http://localhost:5173

## How auth works
1. The user signs in through Clerk's UI in the browser.
2. The frontend asks Clerk for a session token (`getToken()`) and sends it as `Authorization: Bearer <token>`.
3. The Express server uses `clerkMiddleware()` + `getAuth()` to verify it and read the user id.
4. Every query is filtered by that user id, so users only see their own habits.

## API (all routes require a signed-in user)

| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/habits?today=YYYY-MM-DD | List habits with streaks |
| POST | /api/habits | Add a habit |
| DELETE | /api/habits/:id | Delete a habit |
| POST | /api/habits/:id/toggle | Mark done / undo for a date |

## Database
- `habits` (id, user_id, name, created_at): `user_id` is the Clerk user id
- `logs` (id, habit_id, date) with a unique pair (habit_id, date): one row per habit per completed day

Users are stored by Clerk, so there is no users table or password handling in this project.

## Deploy
- Database: Render PostgreSQL (or Neon / Supabase). Copy its connection string.
- Backend: Render Web Service. Set `DATABASE_URL`, `DATABASE_SSL=true`, `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLIENT_URL`.
- Frontend: Vercel. Set `VITE_CLERK_PUBLISHABLE_KEY` and `VITE_API_URL` (your backend URL).
- In the Clerk dashboard, add your deployed frontend domain under allowed origins / domains.
