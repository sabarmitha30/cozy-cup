# Cozy Cup ☕❄️

**Warm moments, without the café bill.**  
Built for **Bharat Builds Tour: Winter Hacks (2026)** — budget-friendly winter drinks, snacks, and rituals under ₹100.

## Links
- **Frontend:** `https://cozy-cup-api.vercel.app/`
- **Backend API:** `https://cozy-cup-s8u7.onrender.com`

## Features
- **Brew My Moment:** Pairs a drink, snack, and activity based on mood, time, budget (INR), and ingredients on hand.
- **Cozy Wall:** 12 curated items with filters, **Read Recipe / View Ritual** modals, and live upvotes (`POST /upvote`).
- **Share a Hack:** Modal to post new drinks, snacks, or activities (`POST /community`).
- **Daily Ritual:** Simple mindfulness challenge counter.

## Tech & AWS Integration
- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Node.js, Express, **AWS SDK v3** (`@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb`)
- **Endpoints:** `GET /`, `GET /community`, `POST /community`, `POST /upvote`, `POST /brew`

> **Note:** Due to an AWS Free Plan console billing error (*"Unable to load"*), the live demo uses Vercel + Render with an in-memory fallback. The code is plug-and-play for **DynamoDB** via `DYNAMODB_ENDPOINT` and `VITE_API_URL`.

## Run Locally
```bash
# Backend
cd server && npm install && npm start

# Frontend (new terminal, root folder)
npm install && npm run dev

## Credits
- **AI Collaboration:** Built with assistance from **Gemini** for code refinement, AWS SDK v3 DynamoDB integration, debugging, and documentation.
