# FinFlow Dashboard

Production-ready MVP for a fintech operations dashboard with a React + TypeScript frontend and an Express + Prisma backend.

## Stack

- React + TypeScript + TailwindCSS
- Node.js + Express
- Prisma ORM
- PostgreSQL

## Project Structure

```text
finflow-dashboard/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── lib/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
├── .env.example
├── package.json
└── README.md
```

## Setup

1. Copy `.env.example` to `.env` and update `DATABASE_URL` if needed.
2. Make sure PostgreSQL is running and the target database exists.
3. Install dependencies from the repository root:
   - `npm install`
4. Run the Prisma migration against your database:
   - `npm run prisma:migrate --workspace server -- --name init`
5. Seed demo data:
   - `npm run seed`
6. Start both apps:
   - `npm run dev`

## API Endpoints

- `GET /api/dashboard-summary`
- `GET /api/merchants`
- `POST /api/merchants`
- `GET /api/transactions`
- `POST /api/transactions`
- `GET /api/settlements`

## Build

- `npm run build`
