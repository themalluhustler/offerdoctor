# Offer Doctor

Offer Doctor is a simple MVP web app for Indian dropshippers to generate an opinionated offer strategy for a product.

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- OpenAI API route
- Zod schema validation

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create env file:
   ```bash
   cp .env.example .env.local
   ```
3. Add your key in `.env.local`:
   ```env
   OPENAI_API_KEY=...
   ```
4. Start dev server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000`

## Scripts

- `npm run dev` - run locally
- `npm run lint` - lint checks
- `npm run build` - production build
- `npm run start` - run production build

## Core Flow

- Fill required fields for product economics and buyer profile.
- Optionally provide advanced metrics.
- Submit to `/api/diagnose`.
- API validates input, calls OpenAI, validates strict JSON output, and returns UI-ready data.
- Frontend renders seven output cards:
  1. Offer Diagnosis
  2. Recommended Offer Stack
  3. Do Not Use This Offer
  4. Product Page Framing
  5. Ad Framing
  6. Value Enhancers
  7. Execution Notes
