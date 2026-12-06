# PERN Auth

A minimal full-stack authentication app built with the **PERN** stack
(PostgreSQL, Express, React, Node.js). Supports user registration,
login, and logout using JWTs stored in `httpOnly` cookies.

## Tech Stack

- **Backend:** Node.js, Express 4, TypeScript
- **Database:** PostgreSQL (`pg`)
- **Authentication:** JWT, bcrypt
- **Frontend:** React 18, TypeScript, Vite, React Router, Axios,
  Tailwind CSS

## Features

- Register, login, and logout
- JWT authentication with `httpOnly` cookies
- Protected API endpoint (`/me`) and frontend routes
- Input validation and password hashing
- Centralized backend error handling
- Automatic redirects for authenticated users
- 404 page

## Project Structure

```text
pern-auth/
├── backend/
│   └── src/
│       ├── config/       # Environment and database
│       ├── middleware/  # Authentication
│       ├── routes/      # Auth endpoints
│       ├── utils/       # Async error handler
│       └── server.ts
└── frontend/
    └── src/
        ├── components/
        ├── context/
        ├── lib/
        ├── pages/
        ├── types/
        ├── App.tsx
        └── main.tsx
```

## Requirements

- Node.js 18+
- PostgreSQL 14+
- npm

## Getting Started

### 1. Database

Create a database and run:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/pern_auth
JWT_SECRET=your_long_random_secret
PORT=3001
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Run the server:

```bash
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env` if not using the Vite proxy:

```env
VITE_API_URL=http://localhost:3001
```

Run the app:

```bash
npm run dev
```

Frontend: `http://localhost:5173`\
Backend: `http://localhost:3001`

## API

Base path: `/api/auth`

Method Endpoint Description

---

`POST` `/register` Register a user
`POST` `/login` Log in
`GET` `/me` Get the authenticated user (protected)
`POST` `/logout` Log out

## Security

- Passwords hashed with bcrypt (cost factor 10).
- JWT stored in an `httpOnly` cookie.
- Cookie settings configured for development and production.
- Generic login error to reduce user enumeration.
- Environment variables validated at startup.
- Request body limited to 10 KB.

## Scripts

Backend Description

---

`npm run dev` Start development server
`npm run build` Compile TypeScript
`npm start` Run compiled server

Frontend Description

---

`npm run dev` Start Vite
`npm run build` Build for production
`npm run preview` Preview production build

## Environment Variables

Variable Required Description

---

`DATABASE_URL` Yes PostgreSQL connection string
`JWT_SECRET` Yes JWT signing secret
`PORT` No Backend port (default: `3001`)
`CLIENT_URL` No Frontend origin for CORS
`NODE_ENV` No Runtime environment
`VITE_API_URL` No Backend URL for frontend
