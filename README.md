<div align="center">

# Capsule AI

**Switch AI models. Keep your project context.**

Portable, versioned project memory and context compression for multi-model AI workflows.

[![Next.js](https://img.shields.io/badge/Next.js-16.3.4-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.8-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Motion](https://img.shields.io/badge/Motion-15.0.3-0055FF?style=flat-square)](https://motion.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-12.29.0-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)

[Overview](#project-overview) · [Architecture](#system-architecture) · [Tech Stack](#technology-stack) · [Getting Started](#installation-and-setup) · [API Spec](#api-and-architecture-documentation) · [Roadmap](#roadmap)

</div>

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Problem Statement and Motivation](#problem-statement-and-motivation)
3. [Key Features](#key-features)
4. [System Architecture](#system-architecture)
5. [Technology Stack](#technology-stack)
6. [How It Works / Workflow](#how-it-works--workflow)
7. [Project Structure](#project-structure)
8. [Installation and Setup](#installation-and-setup)
9. [Environment Variables](#environment-variables)
10. [Running the Application](#running-the-application)
11. [Package Management (pnpm)](#package-management-pnpm)
12. [API and Architecture Documentation](#api-and-architecture-documentation)
13. [Demo and Screenshots](#demo-and-screenshots)
14. [Roadmap](#roadmap)
15. [Contributing Guidelines](#contributing-guidelines)
16. [License and Acknowledgements](#license-and-acknowledgements)

---

## Project Overview

**Capsule AI** (`capsule-ai`, `v0.1.0`) is designed to convert long, unstructured AI coding and planning conversations into compact, immutable, versioned project snapshots (`ContextCapsule` v1.0) containing project goals, constraints, architecture stack, technical decisions with rationale, open tasks, and coding conventions.

### Implementation Status at a Glance

This repository contains both an **implemented Next.js 16 frontend** and a **complete system specification** inside [`docs/`](./docs/). Claims throughout this document distinguish what exists in code today from what is planned:

| Layer | Current Status | Details |
| :--- | :--- | :--- |
| **Landing Page & Interactive Demo** | **Implemented** | Multi-section Next.js 16 App Router UI with light/dark theme support and an interactive 4-stage pipeline simulation using local sample data |
| **Contract Schemas (Frontend)** | **Implemented** | Strict Zod schemas for `ContextCapsule`, `MemoryItem`, `TaskStatus`, and `SourceProvider` in [`types/capsule.ts`](./types/capsule.ts) |
| **Workspace & Transfer App Routes** | **Planned** | `/login`, `/workspace`, and `/transfer` flows specified in [`docs/COMPONENTS.md`](./docs/COMPONENTS.md) |
| **FastAPI Backend & AI Engine** | **Planned** | Modular monolith REST API (`/api/v1`), extraction pipeline, PostgreSQL 17 + `pgvector` storage, and OpenAI/Gemini adapters specified in [`docs/`](./docs/) |
| **Chrome Extension (MV3)** | **Planned** | Phase 5 side-panel capture and click-only composer injection specified in [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md) |

---

## Problem Statement and Motivation

1. **Decisions get buried:** Critical architectural choices, constraints, and rationales disappear inside multi-thousand-token chat threads full of greetings, dead code, and reversed experiments.
2. **Tasks get forgotten:** Pending implementation work and open questions drift across sessions without a single source of truth.
3. **Switching models means repeating yourself:** Moving between ChatGPT, Gemini, Claude, or DeepSeek—or opening a fresh thread when context quality degrades—forces engineers to manually re-explain their entire project.

Capsule AI addresses this with a **"faithful before small"** invariant ([`docs/SYSTEM_ARCHITECTURE.md`](./docs/SYSTEM_ARCHITECTURE.md)): filler and superseded turns are compressed, while active decisions and constraints are never dropped.

---

## Key Features

### Implemented in the Repository
- **Interactive 4-Stage Pipeline Demo (`/#how-it-works`):** Step-by-step client simulation (`Ingest → Extract → Organize → Transfer`) with `Run demo`, `Pause`, `Replay`, `Previous`/`Next` controls, clickable memory-to-source message provenance highlighting, JSON preview toggle, and working `.json` clipboard copy/download.
- **Editorial Light & Dark Design System:** Light-default (`#FAFAF9`) and dark (`#0C0C0C`) semantic CSS variables in [`app/globals.css`](./app/globals.css), `next-themes` persistence, `Geist` & `Geist_Mono` typography, and `prefers-reduced-motion` support.
- **Mobile-First Responsive Architecture:** Verified across `360px`–`1440px` viewports with a Base UI `Sheet` mobile drawer, single-step mobile timeline, and `Before`/`After` demo tabs.
- **Built-vs-Planned Transparency & Engineering Showcase:** Interactive system topology diagram, grouped stack summary, expandable engineering decision cards, and an explicit implementation status matrix.
- **SEO & Metadata Routes:** Static Open Graph image generation ([`app/opengraph-image.tsx`](./app/opengraph-image.tsx)), vector icon ([`app/icon.svg`](./app/icon.svg)), [`app/robots.ts`](./app/robots.ts), and [`app/sitemap.ts`](./app/sitemap.ts).

### Planned (Specified in `docs/`, Not Yet Implemented in Code)
- **Two-Stage Secret Redaction:** Best-effort browser (`lib/redact.ts`) and server regex redaction replacing API keys, JWTs, PEM blocks, and URL passwords with `[REDACTED:<kind>]` before persistence.
- **Multi-Format Conversation Ingestion:** Raw paste, ChatGPT JSON tree traversal, and structured message arrays with SHA-256 deduplication per project.
- **Chunked AI Extraction & Provenance Verification:** Async background jobs extracting typed memories and verifying verbatim source excerpts against `message_index`.
- **Immutable Capsule Versioning & Hybrid Retrieval:** PostgreSQL `capsule_versions` protected against `UPDATE` by database triggers, paired with `pgvector` cosine + importance + full-text keyword scoring scoped by `workflow_intent`.
- **Cross-Provider Transfer & Chrome Extension:** Copyable/downloadable Markdown and JSON handoffs (`dry_run: true`), live API transfer to OpenAI/Gemini (`dry_run: false`), and a Manifest V3 browser extension.

---

## System Architecture

The full system architecture documented in [`docs/SYSTEM_ARCHITECTURE.md`](./docs/SYSTEM_ARCHITECTURE.md) separates the Next.js frontend (implemented) from the FastAPI backend, AI extraction/compression engine, PostgreSQL + `pgvector` store, and provider adapters (planned):

```mermaid
flowchart LR
    subgraph Clients
      WEB["Next.js 16 Web App (Implemented: Landing)"]
      EXT["Chrome Extension MV3 (Planned)"]
    end

    subgraph Backend["FastAPI Modular Monolith (Planned)"]
      REST["REST /api/v1 — Auth, CORS, Limits, Idempotency"]
      JOBS["Background Extraction Jobs"]
      ENGINE["AI Engine: Parser → Chunker → Extractor → Memory → Retriever → Compressor"]
      PROV["Isolated Provider Adapters"]
    end

    DB[("PostgreSQL 17 + pgvector (Planned)")]
    LLM["OpenAI & Gemini APIs (Planned)"]

    WEB -->|"HTTPS + JWT"| REST
    EXT -->|"HTTPS + API Token"| REST
    REST --> JOBS --> ENGINE
    REST --> ENGINE
    ENGINE --> DB
    ENGINE --> PROV --> LLM
```

### Core Architectural Principles
- **Contract-first boundary:** Clients communicate exclusively over `/api/v1` using `snake_case` JSON matching TypeScript Zod schemas and Python Pydantic v2 models without mapping layers.
- **Provider independence:** Vendor SDKs live solely inside `providers/`; saved capsules are plain JSON and deterministic Markdown.
- **Immutable snapshots:** Editing project memories never mutates previously saved `capsule_versions`, preventing context drift during later transfers.

---

## Technology Stack

### Implemented Frontend & Tooling (Verified in `package.json`)

| Category | Technology | Declared Version | Role |
| :--- | :--- | :--- | :--- |
| **Framework** | [Next.js](https://nextjs.org/) | `16.3.4` | App Router, static prerendering, metadata/OG routes |
| **UI Runtime** | [React](https://react.dev/) & `react-dom` | `19.2.8` | Server and Client Component rendering |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | `^5` (`strict: true`) | Static type safety and `@/*` path aliases |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) & `@tailwindcss/postcss` | `^4` | Utility CSS and semantic theme tokens |
| **UI Primitives** | [Base UI](https://base-ui.com/) & [shadcn/ui](https://ui.shadcn.com/) | `@base-ui/react ^1.10.0` | Accessible Accordion, Button, Card, Sheet, Tabs, Tooltip |
| **Animation** | [Motion](https://motion.dev/) | `^15.0.3` | `LazyMotion` (`domMax`), layout transitions, reduced-motion support |
| **Icons & Theme** | `lucide-react`, `next-themes` | `^1.96.0`, `^0.4.6` | Vector icons and light/dark/system theme persistence |
| **Validation** | [Zod](https://zod.dev/) | `^4.6.7` | Strict runtime schemas for `ContextCapsule` and `MemoryItem` |
| **Linting & Pkg** | [ESLint](https://eslint.org/), [pnpm](https://pnpm.io/) | `^9`, `12.29.0` | Flat ESLint config (`eslint-config-next`) and deterministic lockfile |

### Planned Backend, Storage & QA Stack (Documented in `docs/`)

| Layer | Planned Technologies | Spec Source |
| :--- | :--- | :--- |
| **Backend API** | Python 3.11+ (`uv`), FastAPI, Pydantic v2, SQLAlchemy 2.0 async (`asyncpg`), Alembic | [`docs/BACKEND.md`](./docs/BACKEND.md) |
| **Database** | PostgreSQL 17, `pgvector` ≥ 0.8 (1536-dim HNSW cosine + English FTS) | [`docs/DATABASE.md`](./docs/DATABASE.md) |
| **AI & Auth** | `tiktoken` (`o200k_base`), `openai`, `google-genai`, `pyjwt` (HS256), `argon2-cffi` | [`docs/BACKEND.md`](./docs/BACKEND.md) |
| **Testing & QA** | Vitest, Testing Library, Playwright, `@axe-core/playwright`, `pytest`, `ruff`, `mypy` | [`docs/TESTING_AND_QA.md`](./docs/TESTING_AND_QA.md) |

---

## How It Works / Workflow

```mermaid
flowchart LR
    A["01 · Ingest — Paste or ChatGPT JSON"] --> B["02 · Extract — Chunked structured memory"]
    B --> C["03 · Organize — Dedupe, supersede & version"]
    C --> D["04 · Transfer — Task-scoped JSON / Markdown"]
```

1. **Ingest:** Accept pasted transcripts, ChatGPT tree exports, or message arrays; run best-effort secret redaction and SHA-256 deduplication.
2. **Extract:** Chunk messages (`8,000` tokens with overlap), prompt without tools treating transcript text strictly as untrusted data, and verify verbatim source excerpts.
3. **Organize:** Merge duplicates, supersede outdated architecture/decisions while preserving `user_edited` items, and snapshot immutable `capsule_versions` (`v1`, `v2`, …).
4. **Transfer:** Keep project goals, constraints, conventions, and all active decisions while ranking remaining memories by `workflow_intent` for `dry_run` export or live provider transfer.

---

## Project Structure

```text
capsule-ai/
├── app/
│   ├── favicon.ico               # Default application icon
│   ├── globals.css               # Light (#FAFAF9) & Dark (#0C0C0C) semantic CSS tokens
│   ├── icon.svg                  # Geometric Capsule vector favicon
│   ├── layout.tsx                # Geist / Geist_Mono fonts, metadata, theme & motion providers
│   ├── opengraph-image.tsx       # Dynamic Open Graph social preview image
│   ├── page.tsx                  # Landing page Server Component composition
│   ├── robots.ts                 # Robots metadata route
│   └── sitemap.ts                # Dynamic sitemap route
├── components/
│   ├── layout/                   # Navbar, MobileMenu (Sheet), Footer
│   ├── motion/                   # Reveal (IntersectionObserver + noscript safe)
│   ├── providers/                # ThemeProvider, MotionProvider (LazyMotion domMax)
│   ├── sections/                 # Hero, Problem, HowItWorks, PipelinePanels,
│   │                             # Engineering, ArchitectureDiagram, BuiltVsPlanned,
│   │                             # Faq, FinalCta
│   ├── shared/                   # CapsuleMark, Container, Section, SectionHeading, ThemeToggle
│   └── ui/                       # shadcn/ui Base UI components (accordion, badge, button, etc.)
├── content/
│   ├── architecture.ts           # Architecture nodes, stack, engineering decisions, status items
│   ├── faq.ts                    # 5 verified FAQ entries
│   └── landing-page.ts           # Hero, problem, 4-stage demo messages/capsule, CTA copy
├── docs/                         # Full system, API, backend, DB, component & QA specifications
├── lib/
│   ├── motion.ts                 # Centralized animation durations, easings, and variants
│   └── utils.ts                  # Re-exports cn()
├── public/                       # Default Next.js SVG assets
├── types/
│   └── capsule.ts                # Zod schemas & inferred TypeScript types
├── AGENTS.md / CLAUDE.md         # Next.js 16 agent rules
├── components.json               # shadcn/ui Base UI configuration (base-nova)
├── eslint.config.mjs             # ESLint 9 flat config
├── next.config.ts                # Next.js configuration
├── package.json                  # Project manifest and scripts
├── pnpm-lock.yaml                # Deterministic pnpm lockfile (lockfileVersion: '9.0')
├── postcss.config.mjs            # PostCSS plugin for Tailwind CSS v4
└── tsconfig.json                 # Strict TypeScript config (@/* alias)
```

---

## Installation and Setup

### Prerequisites

| Tool | Recommended / Verified Version | Notes |
| :--- | :--- | :--- |
| **Node.js** | `v24.19.0` (verified) / `24 LTS` | Required for Next.js `16.3.4` |
| **pnpm** | `12.29.0` (verified) | Official package manager (`lockfileVersion: '9.0'`) |
| **Git** | Any recent version | Required for cloning and version control |

### Setup Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/def-hrithik/Capsule-Ai.git
   cd Capsule-Ai
   ```

2. **Ensure `pnpm` `12.29.0` is available:**
   ```bash
   corepack enable
   corepack prepare pnpm@12.29.0 --activate
   pnpm -v
   ```

3. **Install dependencies reproducibly from `pnpm-lock.yaml`:**
   ```bash
   pnpm install --frozen-lockfile
   ```

4. **Start the development server:**
   ```bash
   pnpm dev
   ```
   Visit [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

### Current Frontend
No environment variables or `.env` files are required to run the landing page locally. An optional `NEXT_PUBLIC_SITE_URL` variable is supported by [`app/layout.tsx`](./app/layout.tsx) and [`app/sitemap.ts`](./app/sitemap.ts) (defaults to `http://localhost:3000`).

### Planned Configuration (Documented in `docs/`, Not Yet Active)
No `.env.example` file is committed yet. [`.gitignore`](./.gitignore) ignores all `.env*` files. When the workspace routes and FastAPI backend are implemented, the following variables are planned:
- **Frontend ([`docs/DEVELOPMENT_GUIDELINES.md`](./docs/DEVELOPMENT_GUIDELINES.md) §3.1):** `NEXT_PUBLIC_API_MODE` (`mock` | `live`), `NEXT_PUBLIC_API_URL` (`http://localhost:8000/api/v1`).
- **Backend ([`docs/BACKEND.md`](./docs/BACKEND.md) §3):** `APP_ENV`, `DATABASE_URL` (`postgresql+asyncpg://...`), `JWT_SECRET`, `CORS_ORIGINS`, `LLM_PROVIDER`, `EMBEDDING_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `EMBEDDING_DIM` (`1536`).

---

## Running the Application

### Available Scripts (Verified in `package.json`)

| Command | Underlying Script | Description |
| :--- | :--- | :--- |
| `pnpm dev` | `next dev` | Starts the Next.js development server on `http://localhost:3000` |
| `pnpm build` | `next build` | Builds and statically prerenders the production bundle into `.next/` |
| `pnpm start` | `next start` | Serves the compiled production build (run `pnpm build` first) |
| `pnpm lint` | `eslint` | Runs ESLint 9 across the repository |

### Type Checking & Strict Lint Verification

```bash
pnpm exec next typegen
pnpm exec tsc --noEmit
pnpm exec eslint . --max-warnings 0
pnpm build
```

> **Note:** Automated test scripts (`test`, `e2e`) from [`docs/TESTING_AND_QA.md`](./docs/TESTING_AND_QA.md) are planned and not yet configured in [`package.json`](./package.json).

---

## Package Management (pnpm)

Capsule AI migrated from `npm` to **pnpm** (`12.29.0`) in commit `cd9b5d0`, replacing `package-lock.json` with [`pnpm-lock.yaml`](./pnpm-lock.yaml).

```bash
pnpm install                # Install dependencies from pnpm-lock.yaml
pnpm add <package>          # Add a runtime dependency
pnpm add -D <package>       # Add a development dependency
pnpm remove <package>       # Remove a dependency
```

- **`package.json`:** Declares project metadata, scripts, and direct dependency ranges. *(Note: `package.json` does not currently set a `packageManager` field; verify `pnpm -v` matches `12.29.0` manually.)*
- **`pnpm-lock.yaml`:** Locks exact resolved versions (`lockfileVersion: '9.0'`) and integrity hashes. Always commit lockfile updates alongside `package.json`.
- **Do not mix package managers:** Never run `npm install`, `yarn install`, or `bun install`, and never commit `package-lock.json` or `yarn.lock`, as mixing lockfiles causes dependency drift and phantom-dependency inconsistencies.

---

## API and Architecture Documentation

The backend REST API is **not yet implemented in code**. Full specifications for the planned platform live in [`docs/`](./docs/):

| Document | Scope |
| :--- | :--- |
| [`docs/SYSTEM_ARCHITECTURE.md`](./docs/SYSTEM_ARCHITECTURE.md) | High-level topology, ingestion/transfer sequences, token economics, failure modes |
| [`docs/API_SPECIFICATION.md`](./docs/API_SPECIFICATION.md) | REST `/api/v1` contract (`auth`, `projects`, `conversations`, `jobs`, `memories`, `capsules`, `transfer`), idempotency, error envelopes |
| [`docs/BACKEND.md`](./docs/BACKEND.md) | FastAPI layout, AI engine (`parser`, `chunker`, `extractor`, `memory_service`, `retriever`, `compressor`), provider adapters |
| [`docs/DATABASE.md`](./docs/DATABASE.md) | PostgreSQL 17 + `pgvector` schema, HNSW index, immutable `capsule_versions` trigger, hybrid search SQL |
| [`docs/COMPONENTS.md`](./docs/COMPONENTS.md) | Frontend component contracts for landing, `/workspace`, and `/transfer` |
| [`docs/DEVELOPMENT_GUIDELINES.md`](./docs/DEVELOPMENT_GUIDELINES.md) | TypeScript strictness, Zod contract alignment, secret redaction patterns, Git rules |
| [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md) | Two-week build schedule, mock-to-live swap, Day 13 evaluation criteria, Phase 5 Chrome extension |
| [`docs/TESTING_AND_QA.md`](./docs/TESTING_AND_QA.md) | Unit, contract, integration, and 6-width Playwright + axe-core verification plan |
| [`docs/SKILLS.md`](./docs/SKILLS.md) | Agent guardrails and task execution loop |

---

## Demo and Screenshots

- **Interactive Demo:** Run `pnpm dev` and open [http://localhost:3000/#how-it-works](http://localhost:3000/#how-it-works) to step through the 4-stage pipeline simulation (`Ingest`, `Extract`, `Organize`, `Transfer`), inspect source provenance, toggle light/dark themes, and export the example `ContextCapsule` JSON.
- **Static Screenshots:** No application screenshots are currently committed under `public/`.

---

## Roadmap

Based on [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md):

- [x] **Landing Page & Interactive Pipeline Demo** — Completed in Next.js 16 + Tailwind v4 + Motion + Base UI
- [ ] **Frontend Workspace & Transfer Views** — Implement `/login`, `/workspace`, `/transfer`, and mock/HTTP `capsuleApi` clients
- [ ] **FastAPI Backend & PostgreSQL + `pgvector`** — Database migrations, auth/isolation, ingestion, async extraction jobs, and immutable capsule versioning
- [ ] **LLM Provider Integration & Evaluation** — OpenAI and Gemini extraction/transfer adapters plus fidelity evaluation on real transcripts
- [ ] **Chrome Extension (Manifest V3)** — Side panel capture and click-only composer injection

---

## Contributing Guidelines

1. Branch from `main` using descriptive names (`feat/...`, `fix/...`, `docs/...`, `chore/...`).
2. Use `pnpm` (`12.29.0`) exclusively for all dependency changes and scripts.
3. Follow strict TypeScript (`strict: true`, no `any`) and semantic CSS token rules (no hardcoded colors in components).
4. Run verification before opening a pull request:
   ```bash
   pnpm exec next typegen
   pnpm exec tsc --noEmit
   pnpm exec eslint . --max-warnings 0
   pnpm build
   ```
5. Use Conventional Commits (e.g., `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`).

> **Note:** Standalone `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md` files have not been added yet.

---

## License and Acknowledgements

### License
**Not Specified:** [`package.json`](./package.json) sets `"private": true`, and no `LICENSE` file currently exists in the repository. All rights remain reserved by the repository owner until an explicit license is added.

### Acknowledgements
- [Next.js](https://nextjs.org/), [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), and [Tailwind CSS](https://tailwindcss.com/)
- [Base UI](https://base-ui.com/) & [shadcn/ui](https://ui.shadcn.com/) — Accessible component primitives
- [Motion](https://motion.dev/) & [Lucide](https://lucide.dev/) — Animation primitives and iconography
- [Vercel Geist](https://vercel.com/font) — `Geist` and `Geist_Mono` typography
- [pnpm](https://pnpm.io/) — Fast, strict package management
