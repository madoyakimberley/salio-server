# Salio

A modern full-stack personal finance and budgeting workspace built with Next.js 15.

## Overview

Salio provides a secure environment for tracking cash flow, budgets, bills, loans, obligations, and daily spending while ensuring every user can only access their own data through strict row-level security.

## Features

- Dynamic financial dashboard with live calculations
- Safe-to-Spend tracking with non-negative balance protection
- 7-day rolling bills calendar
- Loan and obligation management
- Pending transaction categorization
- JWT authentication with row-level security
- Next.js 15 App Router architecture

## Tech Stack

| Technology | Description |
|------------|-------------|
| Framework | Next.js 15 |
| Language | TypeScript |
| ORM | Drizzle ORM |
| Database | SQL Database |
| Authentication | JWT (`jose`) |
| Styling | Tailwind CSS |

## Project Structure

```text
salio-server/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   ├── onboarding/
│   │   └── signup/
│   ├── api/
│   │   ├── accounts/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   ├── logout/
│   │   │   ├── password/
│   │   │   ├── pin/
│   │   │   └── signup/
│   │   ├── budget-categories/
│   │   │   ├── [id]/spend/
│   │   │   └── route.ts
│   │   ├── loans/
│   │   │   ├── [id]/
│   │   │   └── route.ts
│   │   ├── obligations/
│   │   │   ├── [id]/
│   │   │   │   ├── lock/
│   │   │   │   └── pay/
│   │   │   └── route.ts
│   │   ├── onboarding/
│   │   ├── pending-entries/
│   │   │   ├── [id]/confirm/
│   │   │   └── route.ts
│   │   └── safety/
│   ├── dashboard/
│   ├── bills/
│   ├── budgets/
│   ├── loans/
│   ├── safety/
│   ├── transactions/
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── Components/
├── db/
├── lib/
├── public/
│   └── images/
├── .env
├── .gitignore
├── drizzle.config.ts
├── eslint.config.mjs
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── proxy.ts
├── README.md
└── tsconfig.json
```

## Getting Started

### Clone the repository

```bash
git clone https://github.com/madoyakimberley/salio-server.git
cd salio-server
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

```env
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_super_secret_jwt_key
```

### Push the database schema

```bash
npm run db:push
```

### Start the development server

```bash
npm run dev
```

Visit `http://localhost:3000`.

## Architecture

### Authentication

- JWT-based authentication using secure HTTP-only cookies
- Route protection through `proxy.ts`
- User ownership enforced through `requireOwnUserId()`

### Financial Engine

- Safe-to-Spend calculations prevent negative balances
- Real-time dashboard metrics
- Defensive number handling for financial accuracy

### API

- Next.js 15 Route Handlers
- Async route parameters
- Optimized Drizzle ORM queries

## Security

- Strict row-level authorization
- Protected dashboard routes
- Secure session management
- User-scoped CRUD operations

## License

This project is licensed under the MIT License.
