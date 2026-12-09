# STUDY SPACE – Faculty of Biotechnology

Complete React + TypeScript + Vite web application for Faculty of Biotechnology students, featuring:
- **Student Authentication** (Email/Password registration, password reset, and 1-Click Demo Student access)
- **Pomodoro Focus Timer & Study Planner** (Daily/weekly/monthly tasks with subject tags and priorities)
- **Secure AI Quiz Generator** (Powered by Google Gemini via a Vercel Serverless Function `/api/generate-quiz`)
- **Spaced-Repetition Flashcards** (Interactive flip cards with Hard/Medium/Easy scheduling)
- **Notes & Student Community** (Private notes, file uploads, and public peer resource sharing)
- **Bilingual UI & Dark Mode** (Full English LTR & Arabic RTL support)

---

## How to Add Your Gemini API Key Securely
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey) and click **Create API key**.
2. Copy the key.
3. **Never paste this key into any `.tsx` file.** Instead, add it as an Environment Variable named `GEMINI_API_KEY` in Vercel (see below) or in a local `.env` file.

---

## How to Publish Online for Free (Vercel)
1. Unzip this project folder on your computer.
2. Create a free account at [GitHub.com](https://github.com) and create a new repository called `study-space-biotech`.
3. Upload all files and folders from this project into that GitHub repository.
4. Go to [Vercel.com](https://vercel.com), sign in with GitHub, and click **Add New → Project**.
5. Import your `study-space-biotech` repository.
6. Before clicking Deploy, expand **Environment Variables** and add these 7 variables:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `GEMINI_API_KEY` *(your secret Google AI Studio key)*
7. Click **Deploy**. In ~45 seconds, Vercel will give you a live `https://...vercel.app` link!

---

## Local Development (Optional)
If you have Node.js installed:
```bash
npm install
cp .env.example .env
# Fill in your keys inside .env
npm run dev
```
