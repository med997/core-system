# Core System - Developer & AI Agent Guide

## 1. Project Overview

This is a comprehensive **Core System** for utility/energy management, built as a monorepo using **Nx**. It includes modules for Assets, Billing, Project Management, and more.

## 2. Tech Stack

- **Monorepo Tool**: Nx
- **Frontend**: Angular 20 (Standalone Components, Signals preferred)
- **Backend**: NestJS (Modular architecture)
- **Node**: Nodejs version 22.18.0+
- **Database**: PostgreSQL with **Prisma ORM**
- **Styling**: TailwindCSS (Utility-first) + PrimeNG (UI Components)
- **State Management**: Service-based + RxJS

## 3. Project Structure

The workspace is organized as follows:

- **`apps/web`**: The main Angular frontend application.
  - `src/app/core`: Singleton services, guards, interceptors.
  - `src/app/features`: Feature modules (e.g., `assets`, `billing`, `projects`).
  - `src/app/shared`: Reusable UI components.
  - `src/assets/i18n`: Translation files (`en.json`, `ar.json`).
- **`apps/api`**: The main NestJS backend application.
  - `src/app`: API feature modules corresponding to frontend features.
- **`prisma/schema.prisma`**: The **Single Source of Truth** for the database schema.
- **`libs`**: Shared libraries (interfaces, DTOs, utilities).

## 4. Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL (Running locally or via Docker)
- Nx CLI (`npm install -g nx`)

### Setup

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Environment Setup**:
    - Ensure `.env` contains the correct `DATABASE_URL`.
3.  **Database Migration**:
    - Push schema changes to the database:
    ```bash
    npx prisma migrate dev
    ```

    - Seed the database (if needed):
    ```bash
    npx prisma db seed
    ```

### Running the Application

We have provided convenient scripts in `package.json`:

- **Start API**: `npm run start:api` (Runs `nx serve api` on port 3000)
- **Start Web**: `npm run start:web` (Runs `nx serve web` on port 4200)
- **Start All**: `npm run start:all` (Runs both concurrently)

## 5. Development Guidelines for AI Agents

**⚠️ CRITICAL RULES FOR AI AGENTS:**

1.  **Database First**: When implementing new features, **ALWAYS** start by analyzing and updating `prisma/schema.prisma`. This is the ground truth.
2.  **Standalone Components**: Use Angular Standalone Components. Do not declare components in `NgModule` unless necessary (use `imports: []` in the component decorator).
3.  **Lazy Loading**: All feature modules must be lazy-loaded in `app.routes.ts`.
4.  **Internationalization**:
    - **NEVER** hardcode text in HTML.
    - Use the `translate` pipe: `{{ 'KEY_NAME' | translate }}`.
    - Update **BOTH** `src/assets/i18n/en.json` and `src/assets/i18n/ar.json`.
5.  **Tailwind & PrimeNG**: Use Tailwind for layout (`flex`, `grid`, `p-4`) and PrimeNG for complex components (`p-table`, `p-dialog`).

## 6. Module Specifics

### A. Assets & Maintenance (`apps/web/src/app/features/assets`)

- **Key Entities**: `CoreStation`, `CoreGenerator`, `CoreSolarStation`, `CoreAsset`.
- **Features**: Station monitoring, maintenance requests, asset registry.

### B. Billing & Customers (`apps/web/src/app/features/billing`)

- **Key Entities**: `CoreCustomer`, `CoreSubscriptionRequest`, `CoreSubsidy`.
- **Features**: Customer management, new subscription wizard, billing dashboard.

### C. Projects & Planning (`apps/web/src/app/features/projects`)

- **Key Entities**: `CoreProject`, `CoreProjectPlan`, `CoreProjectTask`.
- **Features**: Project Dashboard, WBS Editor, Gantt Chart.

---

**Happy Coding!**
