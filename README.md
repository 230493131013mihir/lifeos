# LifeOS AI

A full-stack SaaS productivity dashboard built with React, Tailwind, Redux Toolkit, Node.js, Express, MongoDB, JWT auth, refresh tokens, Swagger, Docker, CI, and an admin panel.

## Features

- Email/password auth with OTP verification, forgot/reset password, access tokens, refresh-token cookies, and Google login endpoint.
- Security middleware: Helmet, CORS, rate limiting, Mongo sanitize, XSS clean, bcrypt, JWT, and AES-256-GCM vault encryption.
- Core modules: Dashboard, Tasks, Notes, Habits, Expenses, Password Vault, and Journal.
- Admin panel: user management, analytics, audit logs, reports, and editable app settings.
- Database: Mongoose schemas for users, modules, audit logs, and settings.
- Docs and delivery: Swagger at `/api/docs`, Docker Compose, GitHub Actions, Jest/Supertest tests, README, installation, deployment, and API overview.

## Folder Structure

```text
lifeos-ai/
  backend/
    app.js
    server.js
    config/
      db.js
      swagger.js
    controllers/
      adminController.js
      authController.js
      expenseController.js
      habitController.js
      journalController.js
      noteController.js
      taskController.js
      vaultController.js
    middleware/
      auditLog.js
      auth.js
      errorHandler.js
      rateLimiter.js
    models/
      AppSetting.js
      AuditLog.js
      Expense.js
      Habit.js
      Journal.js
      Note.js
      Task.js
      User.js
      Vault.js
    routes/
      adminRoutes.js
      authRoutes.js
      expenseRoutes.js
      habitRoutes.js
      journalRoutes.js
      noteRoutes.js
      taskRoutes.js
      vaultRoutes.js
    tests/
      auth.test.js
    utils/
      encryption.js
      ensureAdmin.js
      generateToken.js
      sendEmail.js
  frontend/
    src/
      api/
      components/
      hooks/
      pages/
      store/
      App.jsx
      index.css
      main.jsx
  .github/workflows/ci.yml
  docker-compose.yml
```

## Installation

Backend:

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open the app at `http://localhost:5173`. The API runs at `http://localhost:5000`.

## Fixing the MongoDB Error

If you see `querySrv ECONNREFUSED` or `DNS_TIMEOUT`, your Atlas SRV hostname cannot be resolved from your machine/network. Use one of these fixes:

1. Use Docker: from the project root run `docker compose up --build`. This starts a local MongoDB container and points the backend to it.
2. Use local MongoDB: set `MONGO_URI=mongodb://127.0.0.1:27017/lifeos-ai` in `backend/.env`, then run `npm run dev`.
3. Use Atlas: confirm the cluster hostname is correct, your IP is allowed in Atlas Network Access, and your DNS/firewall/VPN allows SRV lookups.

For UI-only debugging, set `SKIP_DB=true`; the health endpoint and app shell will run, but database-backed routes need MongoDB.

## Admin Login

On first successful database connection, the backend creates the first admin if no admin exists and these variables are set:

```env
ADMIN_NAME=LifeOS Admin
ADMIN_EMAIL=admin@lifeos.ai
ADMIN_PASSWORD=change_this_admin_password
```

Change these before production.

## API Overview

Auth:

```text
POST /api/auth/register
POST /api/auth/verify-otp
POST /api/auth/resend-otp
POST /api/auth/login
POST /api/auth/google
POST /api/auth/forgot-password
POST /api/auth/reset-password/:token
POST /api/auth/refresh
POST /api/auth/logout
GET  /api/auth/me
```

Modules:

```text
GET|POST       /api/tasks
PUT|DELETE    /api/tasks/:id
GET|POST       /api/notes
PUT|DELETE    /api/notes/:id
GET|POST       /api/habits
PUT|DELETE    /api/habits/:id
PATCH          /api/habits/:id/toggle
GET|POST       /api/expenses
PUT|DELETE    /api/expenses/:id
GET            /api/expenses/summary
GET            /api/expenses/export.csv
GET|POST       /api/vault
PUT|DELETE    /api/vault/:id
GET            /api/vault/:id/reveal
GET            /api/vault/generate
GET            /api/journal
PUT|DELETE    /api/journal/:date
```

Admin:

```text
GET    /api/admin/analytics
GET    /api/admin/users
PATCH  /api/admin/users/:id
DELETE /api/admin/users/:id
GET    /api/admin/logs
GET    /api/admin/reports
GET    /api/admin/settings
PUT    /api/admin/settings
```

## Database ER Diagram

```mermaid
erDiagram
  User ||--o{ Task : owns
  User ||--o{ Note : owns
  User ||--o{ Habit : owns
  User ||--o{ Expense : owns
  User ||--o{ Vault : owns
  User ||--o{ Journal : owns
  User ||--o{ AuditLog : creates
  AppSetting ||--|| AppSetting : stores
```

## Testing

```bash
cd backend
npm test
```

## Deployment

Frontend on Vercel:

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`

Backend on Render:

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Add every variable from `backend/.env.example`

Database:

- Use MongoDB Atlas for production.
- Add the backend host IP to Atlas Network Access.
- Use strong JWT secrets, a strong admin password, and a fresh 64-character hex `VAULT_ENCRYPTION_KEY`.

## Verification

- Backend tests pass with `npm test`.
- Frontend production build passes with `npm run build`.
- Backend health check responds at `/api/health`.
