# Crystal People (Lite)

Monthly performance check-ins for 20 employees. Next.js, Supabase, Groq.

## Setup
1. Create a free project at supabase.com. In the SQL Editor, run `supabase/schema.sql`.
2. Create a free API key at console.groq.com.
3. Copy `.env.example` to `.env.local` and fill in the values.
4. `npm install`, then `npm run dev`, and open http://localhost:3000.

## Deploy
1. Push this folder to a new GitHub repository.
2. Import the repository at vercel.com.
3. Add the same environment variables in the Vercel project settings, then deploy.

## Test before submitting
- Manager: score an employee 5/5/5 with the comment "Missed several deadlines". The AI should flag it.
- Manager: write a specific, consistent comment. It should save without extra steps.
- Employee (Aarav Sharma): the timeline shows only his reviews, and the AI summary works.

## Limits
Sign-in is a demo user picker with no password, as the brief allows. Anyone with the link can choose any user, so use demo data only.
