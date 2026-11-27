<div align="center">

# Mini Project Manager

**A modern, full-stack SaaS project and task management platform built with Next.js 16, TypeScript, Redux Toolkit, Tailwind CSS 4, and MongoDB Atlas.**

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=111111)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.15-764ABC?style=for-the-badge&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Mongoose](https://img.shields.io/badge/Mongoose-9.13-880000?style=for-the-badge&logo=mongoose&logoColor=white)](https://mongoosejs.com/)
[![JWT](https://img.shields.io/badge/JWT-HttpOnly_Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=5EEAD4)](https://jwt.io/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Screenshots](#screenshots)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Database Models](#database-models)
- [Authentication & Security](#authentication--security)
- [Testing](#testing)
- [Deployment](#deployment)
- [Future Improvements](#future-improvements)
- [Author & Credits](#author--credits)

---

## Overview

**Mini Project Manager** is a full-stack, multi-user project and task management web application designed for speed, clarity, and strict data isolation. Built on the Next.js 16 App Router with a dark charcoal and teal SaaS interface, it enables users to organize workspaces into projects, track tasks across workflow stages, monitor deadlines in UTC, and view real-time completion metrics from a unified dashboard.

### What Problem It Solves

- Replaces scattered spreadsheets and unauthenticated to-do lists with a structured, multi-tenant workspace backed by MongoDB Atlas.
- Enforces server-side authentication and strict per-user ownership checks (`ownerId`) across every project, task, and dashboard query.
- Provides immediate visibility into pending work, overdue deadlines, completion velocity, and recent workspace activity without manual tracking.

---

## Features

- **Authentication & Authorization**: Full signup, login, logout, and session hydration (`/api/auth/me`) with server-side route protection in `DashboardLayout` and `AuthLayout`.
- **Secure JWT Authentication**: Signed JSON Web Tokens stored in `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production).
- **Project Management (CRUD)**: Create, view, search, edit, and delete projects with live task counters and cascading task cleanup on project deletion.
- **Task Management (CRUD)**: Create, edit, delete, and inspect tasks linked to owned projects, with ownership verification on project reassignment.
- **Task Status Workflow**: Track tasks across `todo`, `in-progress`, and `done` with one-click status cycling on task cards.
- **Due-Date & Overdue Tracking**: Consistent UTC day-boundary calculations for tasks due today, upcoming deadlines, and overdue alerts.
- **Real-Time Dashboard Statistics**: Server-side MongoDB aggregation computing total projects, recent projects (7-day UTC window), task breakdowns, completion rate, and upcoming deadlines.
- **Recent Activity Feed**: Accurate event timeline distinguishing `project_created`, `project_updated`, `task_created`, `task_updated`, and `task_completed` using persisted timestamps.
- **Search, Filtering & Sorting**: Filter tasks by status (`all`, `todo`, `in-progress`, `done`) and project, search by title/description, and sort by due date or creation time.
- **Responsive Dark-Themed UI**: Modern charcoal (`#111111` / `#1C1C1C` / `#1D1D1D`) and teal (`#5EEAD4`) interface using self-hosted **Inter Variable** typography, a persistent desktop sidebar, mobile drawer navigation, and clean modals.
- **Strict User-Specific Data Isolation**: Every database query is scoped to the authenticated user's server-derived `_id`—client-supplied `ownerId` values are never accepted.

---

## Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, Lucide React, Inter Variable (`next/font/local`) |
| **Backend** | Next.js API Route Handlers (Node.js runtime) |
| **Database** | MongoDB Atlas, Mongoose 9 ODM |
| **State Management** | Redux Toolkit, React Redux |
| **Authentication & Validation** | `jsonwebtoken`, `bcryptjs`, `zod`, `HttpOnly` Cookies |
| **Development & Testing** | ESLint 9, TypeScript (`tsc --noEmit`), `tsx` (`node:test` runner) |

---

## Screenshots

> **Note:** Repository screenshots have not been added yet. Once you capture screenshots of the live application (for example in `public/screenshots/`), place them below using relative paths.

| Screen | Preview |
| :--- | :--- |
| **Dashboard (Desktop)** | _Add screenshot: `![Dashboard](public/screenshots/dashboard.png)`_ |
| **Projects Workspace** | _Add screenshot: `![Projects](public/screenshots/projects.png)`_ |
| **Tasks Board** | _Add screenshot: `![Tasks](public/screenshots/tasks.png)`_ |
| **Authentication (Login / Signup)** | _Add screenshot: `![Login](public/screenshots/login.png)`_ |

---

## Application Architecture

```mermaid
flowchart LR
    UI["React 19 / Next.js 16 UI<br/>(Redux Toolkit + Tailwind CSS 4)"]
    AuthGuard["Server Components & Auth Helper<br/>(HttpOnly JWT Cookie Verification)"]
    API["Next.js API Route Handlers<br/>(/api/auth, /api/projects, /api/tasks, /api/dashboard)"]
    Zod["Zod Schema Validation<br/>& Ownership Enforcement"]
    DB[("MongoDB Atlas<br/>(Users, Projects, Tasks)")]

    UI -->|"Page Navigation & Actions"| AuthGuard
    UI -->|"HTTPS JSON + HttpOnly Cookie"| API
    API --> Zod
    Zod -->|"Scoped Queries (ownerId = session.userId)"| DB
    AuthGuard -->|"Session Check"| DB
```

### Authentication & Protected Request Flow

1. **Sign Up / Sign In**: Client submits credentials to `POST /api/auth/signup` or `POST /api/auth/login`. Passwords are validated with Zod and hashed/verified using `bcryptjs`.
2. **Token Issuance**: On success, the server signs a JWT (`userId`, `email`) with a 7-day expiration and sets it in an `HttpOnly` cookie (`auth_token`).
3. **Session Hydration & Route Guards**: `AuthInitializer` queries `GET /api/auth/me` on mount to hydrate Redux auth state, while `DashboardLayout` and `AuthLayout` verify the cookie server-side before rendering.
4. **Protected API Requests**: Every `/api/projects`, `/api/tasks`, and `/api/dashboard` handler invokes `getAuthenticatedUser()`, validates MongoDB `ObjectId` parameters and Zod payloads, and filters all reads/writes strictly by `ownerId`.

---

## Project Structure

```text
Mini Project Manager/
├── .env.example                          # Safe environment variable template
├── .gitignore                            # Git ignore rules (ignores .env.local, keeps .env.example)
├── eslint.config.mjs                     # ESLint 9 configuration
├── next.config.ts                        # Next.js 16 configuration (Turbopack + devIndicators: false)
├── package.json                          # Dependencies and npm scripts
├── tsconfig.json                         # TypeScript strict configuration
├── src/
│   ├── proxy.ts                          # Request proxy/middleware entry
│   ├── app/
│   │   ├── globals.css                   # Tailwind CSS 4 @theme tokens & dark color variables
│   │   ├── icon.svg                      # App favicon matching brand icon
│   │   ├── layout.tsx                    # Root layout with Inter Variable (next/font/local) & StoreProvider
│   │   ├── page.tsx                      # Public landing page
│   │   ├── fonts/
│   │   │   └── InterVariable.woff2       # Self-hosted Inter Variable WOFF2 font
│   │   ├── (auth)/
│   │   │   ├── layout.tsx                # Authenticated-user redirect guard
│   │   │   ├── login/page.tsx            # Login page with password visibility toggle
│   │   │   └── signup/page.tsx           # Signup page with validation & visibility toggles
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                # Protected server layout wrapping DashboardShell
│   │   │   ├── dashboard/page.tsx        # Main dashboard overview, metrics, recent items & analytics
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx              # Projects list, search & CRUD modals
│   │   │   │   └── [id]/page.tsx         # Project detail view & scoped task management
│   │   │   └── tasks/page.tsx            # Tasks list with status/project filters & sorting
│   │   └── api/
│   │       ├── auth/                     # login, logout, me, signup route handlers
│   │       ├── dashboard/                # stats, activity route handlers
│   │       ├── projects/                 # projects collection & [id] route handlers
│   │       └── tasks/                    # tasks collection & [id] route handlers
│   ├── components/
│   │   ├── auth/AuthInitializer.tsx      # Hydrates Redux auth state from /api/auth/me
│   │   ├── dashboard/                    # MetricCards, TaskStatusOverview, CompletionProgressCard,
│   │   │                                 # UpcomingDeadlines, RecentActivityFeed, QuickActions
│   │   ├── layout/                       # DashboardShell, Sidebar, Navbar (Top Header)
│   │   ├── projects/                     # ProjectCard, ProjectModal, DeleteConfirmModal
│   │   └── tasks/                        # TaskCard, TaskModal, DeleteTaskModal, TaskStatusBadge
│   ├── lib/
│   │   ├── api-response.ts               # Standardized JSON success/error response helpers
│   │   ├── auth.ts                       # Server-side cookie, SafeUser & session helpers
│   │   ├── jwt.ts                        # JWT signing & verification helpers
│   │   └── mongodb.ts                    # Cached Mongoose connection helper
│   ├── models/                           # Mongoose schemas: User.ts, Project.ts, Task.ts
│   ├── schemas/                          # Zod validation schemas: auth.ts, project.ts, task.ts
│   ├── store/                            # Redux store, hooks, StoreProvider & slices
│   └── types/index.ts                    # Shared TypeScript interfaces
└── tests/
    ├── api_routes.test.ts                # Auth route handler validation & security tests
    ├── auth.test.ts                      # Auth schema, bcrypt, JWT & cookie tests
    ├── dashboard.test.ts                 # Dashboard stats, UTC boundary & activity tests
    ├── projects.test.ts                  # Project Zod, ObjectId & route security tests
    └── tasks.test.ts                     # Task Zod, query filter, sorting & security tests
```

---

## Getting Started

### Prerequisites

- **Node.js** `20.x` or later
- **npm** `10.x` or later
- A **MongoDB Atlas** cluster (or local MongoDB instance)

### Installation & Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/weber404/Mini-Project-Manager.git
   cd Mini-Project-Manager
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Update `.env.local` with your MongoDB Atlas connection string and a secure `JWT_SECRET` (at least 32 characters).

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Build for production**
   ```bash
   npm run build
   npm start
   ```

---

## Environment Variables

A template is provided in `.env.example`. Never commit `.env.local` or real secrets.

| Variable | Required | Description |
| :--- | :---: | :--- |
| `MONGODB_URI` | Yes | MongoDB Atlas (or local MongoDB) connection string |
| `JWT_SECRET` | Yes | Secret key for signing/verifying JWT tokens (32+ characters; required in production) |
| `JWT_EXPIRES_IN` | Optional | Token expiration reference (e.g., `7d`) |
| `NODE_ENV` | Optional | Runtime environment (`development` or `production`) |
| `NEXT_PUBLIC_APP_URL` | Optional | Public application base URL (e.g., `http://localhost:3000`) |

---

## API Documentation

All protected endpoints require a valid `auth_token` HttpOnly cookie and return `401 Unauthorized` when unauthenticated.

### Authentication Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/signup` | Public | Register a new user, hash password, set JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user credentials and set JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear `auth_token` cookie (`maxAge: 0`) |
| `GET` | `/api/auth/me` | Protected | Return the currently authenticated safe user profile |

### Projects Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/projects` | Protected | List all projects owned by the authenticated user (newest first) with task counts |
| `POST` | `/api/projects` | Protected | Create a new project (`title`, optional `description`) |
| `GET` | `/api/projects/[id]` | Protected | Retrieve a single owned project (`404` if missing or unauthorized) |
| `PATCH` | `/api/projects/[id]` | Protected | Update owned project `title` / `description` |
| `DELETE` | `/api/projects/[id]` | Protected | Delete owned project and cascade-delete its tasks |

### Tasks Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/tasks` | Protected | List owned tasks with optional `status`, `projectId`, and `sortBy` query filters |
| `POST` | `/api/tasks` | Protected | Create a task linked to an owned project (`title`, `description`, `status`, `dueDate`, `projectId`) |
| `GET` | `/api/tasks/[id]` | Protected | Retrieve a single owned task |
| `PATCH` | `/api/tasks/[id]` | Protected | Update task fields and verify ownership of any reassigned `projectId` |
| `DELETE` | `/api/tasks/[id]` | Protected | Delete an owned task |

### Dashboard Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/dashboard/stats` | Protected | Aggregate project/task counts, completion rate, UTC due-today/overdue/upcoming counts |
| `GET` | `/api/dashboard/activity` | Protected | Return up to 10 recent project and task events sorted newest first |

---

## Database Models

### `User` (`src/models/User.ts`)
- `name`: `String` (required, trimmed, max 100 chars)
- `email`: `String` (required, unique index, lowercase, trimmed, validated)
- `password`: `String` (required, min 6 chars, `select: false` so hashes are excluded by default)
- `timestamps`: `createdAt`, `updatedAt`

### `Project` (`src/models/Project.ts`)
- `title`: `String` (required, trimmed, max 150 chars)
- `description`: `String` (trimmed, max 1000 chars, default `""`)
- `ownerId`: `ObjectId` ref `User` (required, indexed)
- `timestamps`: `createdAt`, `updatedAt`

### `Task` (`src/models/Task.ts`)
- `projectId`: `ObjectId` ref `Project` (required, indexed)
- `ownerId`: `ObjectId` ref `User` (required, indexed)
- `title`: `String` (required, trimmed, max 200 chars)
- `description`: `String` (trimmed, max 2000 chars, default `""`)
- `status`: `"todo" | "in-progress" | "done"` (default `"todo"`, indexed)
- `dueDate`: `Date | null` (default `null`, indexed)
- `timestamps`: `createdAt`, `updatedAt`
- **Indexes**: `{ projectId: 1 }`, `{ ownerId: 1, status: 1 }`, `{ dueDate: 1 }`

---

## Authentication & Security

- **Password Hashing**: Passwords are salted and hashed with `bcryptjs` prior to storage; `password` has `select: false` on the Mongoose schema and is stripped via `toSafeUser()`.
- **JWT & HttpOnly Cookies**: Tokens are signed with `JWT_SECRET` (enforced as mandatory when `NODE_ENV === "production"`), stored in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` enabled in production) with a 7-day expiry.
- **Protected Routes**: Unauthenticated visits to `/dashboard`, `/projects`, or `/tasks` redirect server-side to `/login`. API routes return `401` when the session cookie is missing or invalid.
- **Ownership Validation & User Isolation**: Every query, update, and delete validates `ObjectId` format and matches `ownerId: user._id`. Client-supplied `ownerId` fields are ignored/rejected.
- **Input Validation**: All request bodies and query parameters are validated with Zod (`src/schemas/`).

---

## Testing

The project includes automated unit and integration tests using Node's native `node:test` runner via `tsx`, along with TypeScript strict checking and ESLint.

```bash
# Run TypeScript strict typecheck
npx tsc --noEmit

# Run ESLint
npm run lint

# Run automated unit & integration tests
npx tsx --test tests/**/*.test.ts
```

**Latest Verified Results:**
- **TypeScript (`tsc --noEmit`)**: `0` errors
- **ESLint (`npm run lint`)**: `0` errors, `0` warnings
- **Test Suite (`tests/**/*.test.ts`)**: **73 passed, 0 failed** across **17 suites** (`auth.test.ts`, `api_routes.test.ts`, `projects.test.ts`, `tasks.test.ts`, `dashboard.test.ts`)

---

## Deployment

This application is ready for deployment on **Vercel** with **MongoDB Atlas** as the external cloud database.

> **Architecture Note:** Next.js API Route Handlers (`/api/*`) deploy automatically as **Vercel Functions** (serverless functions). **MongoDB Atlas** remains your external managed database—there is no local database bundled in Vercel.

### Deployment Steps

1. **Push Code to GitHub**
   - Ensure `.env.local` is ignored (`.gitignore` excludes `.env*` while allowing `!.env.example`).
   - Commit and push your repository to `https://github.com/weber404/Mini-Project-Manager.git`.

2. **Connect Repository to Vercel**
   - Sign in to [Vercel](https://vercel.com), click **Add New Project**, and import `weber404/Mini-Project-Manager`.
   - Framework Preset will automatically detect **Next.js**.

3. **Configure Environment Variables in Vercel**
   Add the following variables in **Project Settings → Environment Variables** (for Production & Preview):
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A strong, randomly generated 32+ character secret
   - `NEXT_PUBLIC_APP_URL`: Your deployed Vercel URL (e.g., `https://mini-project-manager.vercel.app`)

4. **Configure MongoDB Atlas Network Access**
   - In MongoDB Atlas → **Network Access**, allow access from Vercel's serverless IP ranges (or `0.0.0.0/0` with strong database user credentials and TLS enabled).

5. **Deploy & Verify**
   - Trigger the Vercel production build (`npm run build`).
   - After deployment, verify `/signup`, `/login`, project/task CRUD, dashboard metrics, and confirm the `auth_token` cookie has `HttpOnly` and `Secure` flags enabled over HTTPS.

---

## Future Improvements

- Team collaboration & shared project invitations with role-based permissions
- Drag-and-drop Kanban board view alongside the task grid
- Task comments, checklists, and file attachments
- Email notifications for upcoming or overdue task deadlines
- Exportable project reports (CSV / JSON)

---

## Author & Credits

- **Repository**: [weber404/Mini-Project-Manager](https://github.com/weber404/Mini-Project-Manager)
- **Built with**: Next.js 16, React 19, TypeScript, Tailwind CSS 4, Redux Toolkit, and MongoDB Atlas

> *If you would like to add personal contact details, portfolio links, or social badges here, share them and they can be added right away.*
