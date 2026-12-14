# Capsule AI

**A Next.js web application foundation built with React, TypeScript, Tailwind CSS v4, and pnpm.**

[![Next.js](https://img.shields.io/badge/Next.js-16.3.4-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.8-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![pnpm](https://img.shields.io/badge/pnpm-12.29.0-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)
[![ESLint](https://img.shields.io/badge/ESLint-9-4B32C3?style=flat-square&logo=eslint&logoColor=white)](https://eslint.org/)

Capsule AI (`capsule-ai`, v`0.1.0`) is currently bootstrapped as a modern Next.js App Router application (`create-next-app`) and standardized on **pnpm** (`12.29.0`) for deterministic, workspace-friendly dependency management.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [Screenshots](#screenshots)
4. [Technology Stack](#technology-stack)
5. [System Architecture](#system-architecture)
6. [Project Structure](#project-structure)
7. [Prerequisites](#prerequisites)
8. [Installation & Setup](#installation--setup)
9. [Environment Variables](#environment-variables)
10. [Running the Application](#running-the-application)
11. [Available Scripts](#available-scripts)
12. [Package Management (pnpm)](#package-management-pnpm)
13. [Git Workflow](#git-workflow)
14. [Development Guidelines](#development-guidelines)
15. [Testing & Deployment](#testing--deployment)
16. [Troubleshooting](#troubleshooting)
17. [Contributing](#contributing)
18. [Roadmap, License & Acknowledgements](#roadmap-license--acknowledgements)

---

## Project Overview

### Purpose
Capsule AI provides the foundational web application shell for building the Capsule AI product using Next.js App Router, React 19, strict TypeScript, and Tailwind CSS v4.

### Problem Statement & Objectives
At its current stage, the repository establishes a clean, reproducible frontend engineering baseline before domain features are built:
- Standardize package resolution and installation on **pnpm** (`12.29.0`), replacing `npm` (`package-lock.json` removed in commit `cd9b5d0`).
- Enforce strict static typing (`tsconfig.json`) and Next.js Core Web Vitals linting (`eslint.config.mjs`).
- Provide zero-configuration font optimization (`Geist` and `Geist_Mono`) and Tailwind CSS v4 theme tokens ready for UI development.

> **Verification Note:** Product-specific domain logic, AI model integrations, backend APIs, authentication, and database schemas have not yet been added to this repository. This document reflects only the verified state of the codebase.

### Target Audience
- Collaborators and frontend/full-stack engineers onboarding onto Capsule AI.
- Contributors setting up a local development environment with `pnpm`.
- Future maintainers reviewing project structure, tooling, and conventions.

---

## Key Features

### Implemented (Verified in Codebase)
- **Next.js App Router Foundation:** Configured with Next.js `16.3.4` and React `19.2.8` (`app/layout.tsx`, `app/page.tsx`).
- **Strict TypeScript Setup:** TypeScript `^5` (`5.9.3` in lockfile) with `"strict": true`, bundler module resolution, and `@/*` path alias mapping (`tsconfig.json`).
- **Tailwind CSS v4 Styling Pipeline:** Integrated via `@tailwindcss/postcss` (`postcss.config.mjs`) and `@import "tailwindcss"` (`app/globals.css`), including light/dark CSS custom properties via `prefers-color-scheme`.
- **Optimized Typography:** Automatic loading and optimization of `Geist` (`--font-geist-sans`) and `Geist_Mono` (`--font-geist-mono`) using `next/font/google` (`app/layout.tsx`).
- **ESLint 9 Flat Configuration:** Pre-configured with `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript` (`eslint.config.mjs`).
- **Standardized pnpm Workflow:** Migrated from `npm` to `pnpm` with `pnpm-lock.yaml` (`lockfileVersion: '9.0'`).

### Planned / Not Yet Implemented
The following capabilities are **not present** in the current repository and remain to be implemented as the project evolves:
- Capsule AI product UI, custom branding, and updated page metadata (currently default `create-next-app` starter content in `app/layout.tsx` and `app/page.tsx`).
- API routes (`app/api/` does not exist yet).
- AI / LLM SDK integrations or external inference services.
- Database layer, ORM, or data persistence.
- Authentication and user session management.
- Automated test suite (unit, integration, or E2E) and CI/CD workflows.

---

## Screenshots

No application screenshots currently exist in the repository. Only the default `create-next-app` SVG assets are present in [`public/`](./public/).

Once Capsule AI UI views are implemented, capture screenshots and store them under `public/screenshots/` or `docs/images/` and embed them here using relative Markdown paths.

---

## Technology Stack

All technologies and versions below are verified directly against [`package.json`](./package.json) and [`pnpm-lock.yaml`](./pnpm-lock.yaml).

| Category | Technology | Declared Version | Resolved (Lockfile) | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| Framework | [Next.js](https://nextjs.org/) | `16.3.4` | `16.3.4` | React full-stack framework (App Router, SSR/SSG, bundling) |
| UI Library | [React](https://react.dev/) & `react-dom` | `19.2.8` | `19.2.8` | Component rendering and DOM runtime |
| Language | [TypeScript](https://www.typescriptlang.org/) | `^5` | `5.9.3` | Static type checking (`strict: true`) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) | `^4` | `4.3.5` | Utility-first CSS framework |
| CSS Tooling | `@tailwindcss/postcss` | `^4` | `4.3.5` | PostCSS plugin for Tailwind CSS v4 |
| Linting | [ESLint](https://eslint.org/) & `eslint-config-next` | `^9` / `16.3.4` | `9.39.5` / `16.3.4` | Code quality, Next.js Core Web Vitals, and TS lint rules |
| Type Definitions | `@types/node`, `@types/react`, `@types/react-dom` | `^20`, `^19`, `^19` | `20.19.43`, `19.3.3`, `19.3.0` | TypeScript ambient declarations |
| Package Manager | [pnpm](https://pnpm.io/) | `12.29.0` (environment) | `lockfileVersion: '9.0'` | Fast, disk-efficient, strict dependency management |

---

## System Architecture

At the current bootstrap stage, Capsule AI operates purely as a Next.js App Router frontend application without backend API routes, database connections, authentication layers, or external AI endpoints.

```mermaid
flowchart LR
    User["Browser Client"] --> Router["Next.js 16.3.4 App Router"]
    Router --> Layout["app/layout.tsx (RootLayout)"]
    Layout --> Fonts["next/font/google (Geist & Geist Mono)"]
    Layout --> Styles["app/globals.css (Tailwind CSS v4)"]
    Layout --> Page["app/page.tsx (Home Page)"]
    Page --> Assets["public/*.svg & app/favicon.ico"]
    Styles --> PostCSS["postcss.config.mjs (@tailwindcss/postcss)"]
```

### Architectural Notes
- **Routing:** Uses the Next.js App Router (`app/` directory). Currently only the root route `/` (`app/page.tsx`) exists.
- **Layout & Fonts:** `app/layout.tsx` wraps all routes, binds CSS font variables `--font-geist-sans` and `--font-geist-mono` on `<html>`, and sets document metadata.
- **Styling:** `app/globals.css` loads Tailwind CSS v4 (`@import "tailwindcss";`) and maps `@theme inline` tokens to `:root` CSS variables supporting light and dark color schemes.
- **Configuration:** [`next.config.ts`](./next.config.ts) currently exports an empty `NextConfig` object with Next.js defaults.

---

## Project Structure

```text
capsule-ai/
├── app/
│   ├── favicon.ico          # Application favicon
│   ├── globals.css          # Tailwind CSS v4 import and theme CSS variables
│   ├── layout.tsx           # RootLayout, Geist fonts, and global metadata
│   └── page.tsx             # Root route ("/") starter page component
├── public/
│   ├── file.svg             # Default starter SVG icon
│   ├── globe.svg            # Default starter SVG icon
│   ├── next.svg             # Next.js logo asset
│   ├── vercel.svg           # Vercel logomark asset
│   └── window.svg           # Default starter SVG icon
├── .gitignore               # Git ignore rules (node_modules, .next, .env*, debug logs)
├── AGENTS.md                # Next.js 16 agent rules referencing local next docs
├── CLAUDE.md                # Imports AGENTS.md (@AGENTS.md)
├── eslint.config.mjs        # ESLint 9 flat config (Next.js Core Web Vitals + TS)
├── next.config.ts           # Next.js configuration (default empty NextConfig)
├── package.json             # Project manifest, scripts, and dependencies
├── pnpm-lock.yaml           # Deterministic pnpm lockfile (lockfileVersion: 9.0)
├── postcss.config.mjs       # PostCSS configuration enabling @tailwindcss/postcss
├── README.md                # Project documentation (this file)
└── tsconfig.json            # TypeScript compiler configuration (strict mode, @/* alias)
```

> **Generated / Ignored Directories:** `.next/`, `node_modules/`, and `next-env.d.ts` are generated locally during install/build/dev and are ignored by Git (see [`.gitignore`](./.gitignore)).

---

## Prerequisites

Ensure the following tools are installed before setting up the project:

| Tool | Recommended / Verified Version | Notes |
| :--- | :--- | :--- |
| **Node.js** | `v24.19.0` (verified in workspace) | `@types/node` `^20` is declared; use a modern Node.js version compatible with Next.js `16.3.4` |
| **pnpm** | `12.29.0` (verified in workspace) | Required official package manager (`pnpm-lock.yaml` uses `lockfileVersion: '9.0'`) |
| **Git** | Any recent version | Required for version control and collaboration |

Verify your installed versions:

```bash
node -v
pnpm -v
git --version
```

---

## Installation & Setup

Follow these steps to set up Capsule AI locally:

### 1. Clone the Repository

```bash
git clone https://github.com/def-hrithik/Capsule-Ai.git
cd Capsule-Ai
```

### 2. Install `pnpm` (If Not Installed)

If `pnpm` is not available on your machine, install version `12.29.0` using one of the official methods:

```bash
# Option A: Using Corepack (bundled with Node.js)
corepack enable
corepack prepare pnpm@12.29.0 --activate

# Option B: Using npm globally
npm install -g pnpm@12.29.0
```

Verify the active version:

```bash
pnpm -v
# Expected: 12.29.0
```

### 3. Install Dependencies

Install dependencies strictly from `pnpm-lock.yaml`:

```bash
pnpm install --frozen-lockfile
```

For normal local installs when updating or pulling branches:

```bash
pnpm install
```

### 4. Start the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application. Editing [`app/page.tsx`](./app/page.tsx) automatically reloads the page via Fast Refresh.

---

## Environment Variables

**Current Status:** No environment variables are required or configured in the current codebase, and no `.env.example` file exists in the repository.

### Safe Configuration Practices (For Future Features)
- [`.gitignore`](./.gitignore) ignores all `.env*` files so local secrets are never committed to Git.
- When environment variables are introduced (for example, AI provider API keys or database URLs):
  1. Store local secrets in `.env.local` (never commit `.env.local`).
  2. Document all required variable names with placeholder values in a committed `.env.example` file.
  3. Prefix client-exposed variables with `NEXT_PUBLIC_` only when safe for browser bundles; keep API keys and credentials server-only.

---

## Running the Application

### Development Mode

Starts the Next.js development server with hot reload on `http://localhost:3000`:

```bash
pnpm dev
```

### Production Build & Server

Compile and optimize the application for production, then start the Next.js production server:

```bash
pnpm build
pnpm start
```

### Linting

Run ESLint across the codebase using [`eslint.config.mjs`](./eslint.config.mjs):

```bash
pnpm lint
```

---

## Available Scripts

The following scripts are defined in [`package.json`](./package.json):

| Command | Underlying Script | Description |
| :--- | :--- | :--- |
| `pnpm dev` | `next dev` | Runs the Next.js development server on port `3000` |
| `pnpm build` | `next build` | Creates an optimized production build in `.next/` |
| `pnpm start` | `next start` | Serves the compiled production build (requires `pnpm build` first) |
| `pnpm lint` | `eslint` | Runs ESLint with Next.js Core Web Vitals and TypeScript rules |

> **Note:** No `test`, `typecheck`, or `format` scripts are currently defined in [`package.json`](./package.json). You can run TypeScript type checking directly without modifying `package.json` via:
> ```bash
> pnpm exec tsc --noEmit
> ```

---

## Package Management (pnpm)

Capsule AI officially migrated from `npm` to **pnpm** (`12.29.0`) in commit `cd9b5d0` (`chore: migrate from npm to pnpm`), removing `package-lock.json` and adding `pnpm-lock.yaml`. All collaborators **must** use `pnpm` exclusively.

### Common pnpm Commands

```bash
# Install all dependencies from pnpm-lock.yaml
pnpm install

# Start the development server
pnpm dev

# Build the application for production
pnpm build

# Start the production server
pnpm start

# Add a runtime dependency
pnpm add <package>

# Add a development-only dependency
pnpm add -D <package>

# Remove a dependency
pnpm remove <package>
```

### Why Capsule AI Uses pnpm
- **Disk Efficiency & Speed:** pnpm stores packages in a global content-addressable store and links them into `node_modules` using hard links/symlinks instead of duplicating files per project.
- **Strict Dependency Isolation:** Unlike `npm` and classic `yarn`, pnpm creates a non-flat `node_modules` structure so code cannot accidentally import undeclared transitive ("phantom") dependencies.
- **Reproducible Builds:** `pnpm-lock.yaml` (`lockfileVersion: '9.0'`) guarantees identical dependency resolution across developer machines and CI environments.

### Key Files Explained
- **`package.json`:** Declares project metadata (`name`, `version`, `private`), runnable `scripts`, and direct `dependencies` / `devDependencies` version ranges.
- **`pnpm-lock.yaml`:** Records the exact resolved version, peer dependency context, and SHA-512 integrity hash of every direct and transitive package. Always commit changes to `pnpm-lock.yaml` alongside `package.json` updates.
- **`packageManager` Field:** In Node.js/Corepack workflows, `"packageManager": "pnpm@12.29.0"` in `package.json` pins the exact package manager binary and version for all contributors.
  - **Current Repository State:** [`package.json`](./package.json) does **not** currently define a `packageManager` field. Until it is added, collaborators should manually verify they are running `pnpm` `12.29.0` (`pnpm -v`).

### Do Not Mix Package Managers or Lockfiles
**Never** run `npm install`, `yarn install`, or `bun install` in this repository, and never commit `package-lock.json` or `yarn.lock`:
- Mixing lockfiles causes conflicting dependency trees between developers and CI.
- `npm` and `yarn` hoist packages differently than `pnpm`, hiding missing dependency declarations that fail under `pnpm` strict mode.
- Multiple lockfiles create unnecessary merge conflicts and stale security audit states.

---

## Git Workflow

### Branch Overview
Verified branches currently tracked in the repository:
- `main` (`origin/main`) – Primary baseline branch.
- `hrithik` (`origin/hrithik`) – Active development branch.

### Recommended Workflow

1. **Sync with the remote branch:**
   ```bash
   git checkout main
   git pull origin main
   ```

2. **Create a descriptive feature or fix branch:**
   ```bash
   git checkout -b feat/<short-description>
   # Examples: feat/chat-ui, fix/layout-styles, docs/update-readme
   ```

3. **Make focused commits using Conventional Commits** (matching existing history such as `chore: migrate from npm to pnpm`):
   ```bash
   git status
   git add <files>
   git commit -m "feat: describe your change concisely"
   ```

4. **Verify before pushing:**
   ```bash
   pnpm lint
   pnpm exec tsc --noEmit
   pnpm build
   ```

5. **Push and open a Pull Request:**
   ```bash
   git push -u origin feat/<short-description>
   ```
   Open a Pull Request targeting `main` (or the agreed integration branch) with a clear summary of changes, verification commands run, and screenshots for any UI updates.

---

## Development Guidelines

- **TypeScript Strictness:** `tsconfig.json` enables `"strict": true`. Avoid `any`; define explicit interfaces/types for props, API payloads, and state.
- **Path Aliases:** Use `@/*` (mapped to the project root `./*` in `tsconfig.json`) for clean module imports.
- **Next.js 16 Conventions:** As noted in [`AGENTS.md`](./AGENTS.md), Next.js `16.3.4` introduces breaking changes relative to older Next.js versions. Consult `node_modules/next/dist/docs/` (available after `pnpm install`) or the official Next.js 16 documentation before implementing new App Router APIs.
- **Styling:** Place global theme tokens and Tailwind v4 directives in [`app/globals.css`](./app/globals.css) and use Tailwind utility classes in components. Ensure both light and dark color schemes remain legible.
- **Linting Compliance:** Do not bypass ESLint rules from `eslint-config-next/core-web-vitals` or `eslint-config-next/typescript` without clear justification.
- **Clean Commits:** Never commit `.env*`, `.next/`, `node_modules/`, `package-lock.json`, `yarn.lock`, or debug logs.

---

## Testing & Deployment

### Testing
- **Current Status:** No unit, integration, or end-to-end testing framework (such as Vitest, Jest, or Playwright) is currently installed or configured in `package.json`.
- **Current Pre-Merge Verification Checklist:**
  ```bash
  pnpm lint
  pnpm exec tsc --noEmit
  pnpm build
  ```

### Deployment
- **Current Status:** No CI/CD workflows (e.g., `.github/workflows/`) or container definitions (`Dockerfile`) exist in the repository yet.
- **Standard Next.js Production Deployment:**
  1. Install production/workspace dependencies reproducibly:
     ```bash
     pnpm install --frozen-lockfile
     ```
  2. Build and start the server:
     ```bash
     pnpm build
     pnpm start
     ```
- **Vercel Deployment:** As a Next.js App Router project (`.vercel` is already listed in `.gitignore`), Capsule AI can be deployed directly to the [Vercel Platform](https://vercel.com/new) with `pnpm` automatically detected via `pnpm-lock.yaml`. See the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for details.

---

## Troubleshooting

| Issue | Likely Cause | Resolution |
| :--- | :--- | :--- |
| `package-lock.json` created accidentally | `npm install` was run instead of `pnpm` | Delete `package-lock.json`, remove `node_modules`, and run `pnpm install --frozen-lockfile` |
| `pnpm: command not found` | `pnpm` is not installed or not on `PATH` | Run `corepack enable` and `corepack prepare pnpm@12.29.0 --activate` (or `npm install -g pnpm@12.29.0`) |
| Lockfile version mismatch error | Older `pnpm` version incompatible with `lockfileVersion: '9.0'` | Upgrade to `pnpm@12.29.0` and re-run `pnpm install` |
| Port `3000` already in use | Another dev server is listening on port `3000` | Stop the existing process or run `pnpm dev -- -p 3001` |
| Stale build or type errors in `.next/` | Cached `.next` artifacts after dependency/file changes | Delete `.next/` and restart with `pnpm dev` or `pnpm build` |
| Missing `node_modules/next/dist/docs/` | Dependencies not installed yet | Run `pnpm install` first |

---

## Contributing

Contributions from team members and external contributors are welcome.

1. Fork or branch from the latest `main` branch.
2. Use `pnpm` (`12.29.0`) for all dependency and script execution.
3. Follow the TypeScript, Tailwind CSS v4, and ESLint conventions in the repository.
4. Keep `pnpm-lock.yaml` updated only when intentionally modifying dependencies in `package.json`.
5. Run `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build` before opening a Pull Request.
6. Provide a concise PR description explaining what changed, why, and how it was verified.

> **Note:** A standalone `CONTRIBUTING.md` or `CODE_OF_CONDUCT.md` file has not yet been added to the repository.

---

## Roadmap, License & Acknowledgements

### Roadmap
No formal product roadmap file is committed to the repository yet. Based on the current starter codebase, immediate foundational next steps include:
- Adding `"packageManager": "pnpm@12.29.0"` to `package.json` to enforce package manager version consistency via Corepack.
- Replacing starter branding, metadata (`app/layout.tsx`), and landing UI (`app/page.tsx`) with Capsule AI's application views.
- Establishing automated testing (e.g., Vitest / Playwright) and CI checks (GitHub Actions for `pnpm lint` and `pnpm build`).
- Adding `.env.example` and documenting service integrations as backend/AI features are introduced.
- Adding a formal `LICENSE` file and `CONTRIBUTING.md` if the repository transitions from private to open-source.

### License
**Unverified / Not Specified:** No `LICENSE` file exists in the repository, and [`package.json`](./package.json) sets `"private": true` without a `"license"` field. Until an explicit license is added, all rights are reserved by the repository owner.

### Acknowledgements
- [Next.js](https://nextjs.org/) and [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app) — Application framework and initial project scaffold.
- [Vercel](https://vercel.com/) & [Geist Font](https://vercel.com/font) — Hosting platform integration and `Geist` / `Geist_Mono` typography.
- [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/), and [pnpm](https://pnpm.io/) — Core runtime, type system, styling, and package management tools.
