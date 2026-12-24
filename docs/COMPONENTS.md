# Capsule: Component Specification

Read `DESIGN.md` first. Data types are defined in `DEVELOPMENT_GUIDELINES.md` §1.2.

## 1. File tree

```text
frontend/
├── app/
│   ├── layout.tsx              # fonts, providers, skip link, Toaster
│   ├── globals.css
│   ├── page.tsx                # composes sections only
│   ├── login/page.tsx          # sign in / register
│   ├── error.tsx · not-found.tsx
│   ├── workspace/page.tsx      # renders <WorkspaceShell/>
│   └── transfer/page.tsx       # renders <TransferView/> inside <Suspense>
├── components/
│   ├── ui/                     # shadcn output only
│   ├── providers/              # ThemeProvider, MotionProvider
│   ├── shared/                 # SiteHeader, SiteFooter, ThemeToggle, SectionShell,
│   │                           # TokenBadge, VersionBadge, CodePreviewFrame,
│   │                           # CopyButton, EmptyState, ErrorState, AnimatedCount
│   ├── sections/               # HeroSection, CompressionPreviewSection, PipelineSection,
│   │                           # CapsuleViewerSection, ExtensionTeaserSection,
│   │                           # BeforeAfterCompressionCard, PipelineStrip
│   ├── workspace/              # WorkspaceShell, ProjectList, IngestPanel, ExtractionReview,
│   │                           # MemoryItemCard, VersionHistory, CapsuleInspector,
│   │                           # CapsuleCodeViewer
│   └── transfer/               # TransferView, ProviderTransferCard, MemoryScopeList,
│                               # TokenDiff, HandoffPreview
├── data/                       # fixtures: transcript.ts, capsule.ts, projects.ts
├── lib/                        # utils.ts, motion.ts, env.ts, redact.ts, tokens.ts, capsuleMarkdown.ts
├── services/                   # capsuleApi.ts, httpCapsuleApi.ts, mockCapsuleApi.ts, apiError.ts
├── types/capsule.ts            # Zod schemas + inferred types
├── tests/                      # unit/ and e2e/
└── .env.example
```

Import direction is one way: `app → sections | workspace | transfer → shared → ui`. `shared` never imports from a feature folder. `workspace` and `transfer` never import each other; move shared pieces to `shared/`. `CapsuleCodeViewer` is also used by the landing page, so place it in `shared/` the first time a second consumer imports it.

## 2. shadcn/ui allowlist

Initialize once. New projects default to **Base UI**; pass the flag so it is explicit.

```bash
pnpm dlx shadcn@latest init -b base
```

Install a component only when the screen being built imports it.

| Component | Used for |
| :--- | :--- |
| `button` | All actions |
| `card` | Feature panels |
| `badge` | Memory type, provider, version, tokens |
| `tabs` | Preview modes, JSON/Markdown, mobile workspace |
| `dialog` | Edit memory item, confirm discard |
| `sheet` | Mobile nav, project drawer |
| `scroll-area` | Project list, version history |
| `separator` | Section and panel rules |
| `tooltip` | Extra hint on icon buttons (never the only label) |
| `textarea` | Transcript paste, task description |
| `input` | Project name, inline edits |
| `select` | Source and target provider |
| `switch` | Include/exclude a memory on transfer (the one addition to the original list) |
| `sonner` | Result toasts |

**Skip:** accordion, avatar, breadcrumb, calendar, carousel, chart, command, combobox, data-table, dropdown-menu, form, menubar, navigation-menu, popover, progress, skeleton (use `<div class="animate-pulse rounded-md bg-muted">`), table, sidebar.

**Base UI rules:**
- Compose triggers with the `render` prop, not `asChild`: `<SheetTrigger render={<Button variant="ghost" />}>`.
- For a link that looks like a button, style the link: `<Link className={buttonVariants()}>`.
- `Select` change values can be `null`; narrow before use.
- Check the generated file's props and data attributes before styling. Do not copy Radix examples.

Other allowed runtime packages: `motion`, `next-themes`, `zod`, `lucide-react`. Anything else needs a written reason in the commit message.

## 3. Page blueprints

### 3.1 `/` Landing (Server Component; interactive parts are client islands)

| # | Section | Layout and content | Mobile | State and motion |
| :-- | :--- | :--- | :--- | :--- |
| 0 | `SiteHeader` | Sticky, `h-14`, glass, 1px bottom border. Logo, Workspace, Transfer, theme toggle | Links in a right `Sheet` | None |
| 1 | `HeroSection` | 12-col: copy spans 7, a compact capsule excerpt spans 5. H1: "Move your project to another model without starting over." Primary "Open workspace", secondary "See how it compresses" (`#compression`) | Stack; buttons full width | No entrance animation |
| 2 | `CompressionPreviewSection` (`id="compression"`) | `BeforeAfterCompressionCard` full width; metrics `42,000 → 5,100 tokens`, `8.2x`, labelled "Example project" | Tabs | Selection highlight, counter, one reveal |
| 3 | `PipelineSection` | `PipelineStrip`, four steps: Ingest, Extract, Compress, Transfer. It is a real sequence, so numbers are allowed | Vertical | Stagger reveal once |
| 4 | `CapsuleViewerSection` | Copy spans 4, `CapsuleCodeViewer` spans 8, fixture data | Stack | Tab indicator, copy state |
| 5 | `ExtensionTeaserSection` | One bordered panel: capture and inject on click only, no background reading. Label "Not yet available". No email form | Stack | None |
| 6 | `SiteFooter` | Name, one line, page links | Stack | None |

### 3.1a `/login`
One centered card, `max-w-sm`: email, password, "Sign in", and a link-style toggle to "Create account". Field errors beside fields; a wrong password shows one generic message. `/workspace` and `/transfer` redirect here in live mode without a token. Mock mode skips it.

### 3.2 `/workspace` Studio

```text
xl (1280+)
┌──────────────────────── header h-14 ─────────────────────────┐
│ Projects 16rem │ Ingest → Review (scrolls) │ Capsule 26rem   │
│ + New project  │                           │ versions        │
│                │                           │ JSON / Markdown │
└──────────────────────────────────────────────────────────────┘
below xl:  header → project button (Sheet) → tabs [Ingest | Review | Capsule]
```

Grid: `xl:grid xl:h-[calc(100dvh-3.5rem)] xl:grid-cols-[16rem_minmax(0,1fr)_26rem]`.

State lives in `WorkspaceShell` as one `useReducer`:

```ts
type Stage = "idle" | "ingesting" | "ingested" | "extracting" | "reviewing" | "saving" | "saved";
// plus: projectId, conversation, draft, versions, activeVersion, error
```

Flow:
1. **Ingest** (`IngestPanel`): paste box or `.json` file (max 10 MB). Redaction runs first and reports "3 secrets removed". Button: "Add conversation". Shows message and token counts.
2. **Extract:** button "Extract context" starts a job. Poll it and show `chunks_done of chunks_total`.
3. **Review** (`ExtractionReview`): goal, constraints, open questions and workflow intent save with `updateProject`; memories save with `updateMemory`. "Exclude" sets `status: "archived"` and is reversible. "Delete" asks first.
4. **Save:** button "Save version" calls `createCapsule` with `base_version`. Toast "Saved v2". On `version_conflict`, reload versions and ask again.
5. **Inspect** (`VersionHistory` + `CapsuleCodeViewer`): newest first; older versions are read-only; "Transfer this version" links to `/transfer?capsule=<id>&v=<n>`.

A failed step keeps all prior input and offers "Try again". Leaving with unsaved edits uses a `Dialog` for in-app navigation and `beforeunload` for tab close.

### 3.3 `/transfer` Handoff

1. Header row: capsule name and `VersionBadge`.
2. Left column: `ProviderTransferCard` (source, target), task `Textarea` (prefilled from `workflow_intent`), `MemoryScopeList` (grouped by type, one `Switch` each, "Include all" and "Include none").
3. Right column (`lg:sticky lg:top-20`): `TokenDiff`, `HandoffPreview`, "Copy handoff", "Download .md", "Download .json".
4. The preview is regenerated 300ms after the last change. Mark it stale while pending and disable Copy.
5. No capsule in the URL or unknown id → `EmptyState` with "Go to workspace".

## 4. Signature components

### 4.1 `BeforeAfterCompressionCard`

```ts
interface Props {
  messages: ChatMessage[];
  memories: MemoryItem[];          // source.message_index links them
  capsuleMarkdown: string;
  sourceTokens: number;
  capsuleTokens: number;
  defaultView?: "raw" | "memory" | "capsule";
}
```
- **Anatomy:** token header (both counts, ratio) → three panes: Raw chat | Structured memory | Compressed capsule. Selecting a memory highlights its source excerpt (`bg-primary/10` with a 2px left rule) and scrolls the raw pane, not the page. On mobile, selecting switches nothing; show the excerpt inline under the item.
- **States:** empty memories → `EmptyState`. Data is static, so no loading state.
- **Overflow:** each pane `min-w-0 overflow-auto max-h-[28rem]`; messages `break-words whitespace-pre-wrap`.
- **Keyboard:** memory rows are buttons with `aria-pressed`.

### 4.2 `CapsuleCodeViewer`

```ts
interface Props {
  capsule: ContextCapsule | null;
  version?: number;
  status?: "ready" | "loading" | "error";
  errorMessage?: string;
  onRetry?: () => void;
  maxHeightClassName?: string;
}
```
- **Anatomy:** toolbar (JSON/Markdown tabs, `VersionBadge`, `CopyButton`, download) over `CodePreviewFrame`.
- JSON is `JSON.stringify(capsule, null, 2)`; Markdown comes from `capsuleToMarkdown()`. Render as text. NEVER `dangerouslySetInnerHTML`.
- **States:** `null` → "No capsule yet. Extract a conversation to create one."; loading → pulse lines; error → message and retry.
- **Overflow:** JSON `whitespace-pre` with both-axis scroll; Markdown `whitespace-pre-wrap break-words`. Toolbar wraps.

### 4.3 `PipelineStrip`

```ts
interface Step { id: string; title: string; description: string; example: string }
interface Props { steps: readonly Step[]; activeId?: string }
```
- Ordered list (`<ol>`). `grid gap-px md:grid-cols-2 lg:grid-cols-4`. Each step: number, title, one sentence, one real output example in mono.
- Static content; renders nothing if `steps` is empty. `example` uses `[overflow-wrap:anywhere]`. `activeId` sets `aria-current="step"`.

### 4.4 `MemoryItemCard`

```ts
interface Props {
  item: MemoryItem;
  mode: "review" | "readonly";
  included?: boolean;              // UI selection, not stored on the item; default true
  onEdit?: (item: MemoryItem) => void;
  onToggle?: (id: string, included: boolean) => void;
  onDelete?: (id: string) => void;
}
```
- **Anatomy:** type dot and label · confidence · content · rationale · source ("Message 14", expands the excerpt) · actions.
- **Confidence:** `≥0.85` "High", `0.60–0.84` "Medium", `<0.60` "Check this" in `text-warning`. Show the number too; tooltip says it is model-reported. `null` → "Not scored".
- **States:** excluded → `opacity-60` plus "Excluded" text; superseded → "Replaced by a later decision"; saving → actions disabled.
- **Overflow:** `min-w-0 break-words`; excerpt `line-clamp-4` with "Show all".

### 4.5 `ProviderTransferCard`

```ts
type SourceProvider = "openai" | "gemini" | "anthropic" | "deepseek" | "other";  // label openai "ChatGPT"
type TargetProvider = "gemini" | "openai";
interface Props {
  source: SourceProvider;
  target: TargetProvider;
  onSourceChange: (v: SourceProvider) => void;
  onTargetChange: (v: TargetProvider) => void;
  disabled?: boolean;
  error?: string;
}
```
- Source `Select` → arrow icon (`rotate-90 sm:rotate-0`) → target `Select`. `flex flex-col sm:flex-row`, each `min-w-0 flex-1`.
- Labels visible. Error below with `role="alert"`. Selects are full width on mobile.

### 4.6 Shared contracts

| Component | Props | Notes |
| :--- | :--- | :--- |
| `SectionShell` | `id?, title?, description?, children, className?` | Owns gutter, max width, rhythm, `scroll-mt-20` |
| `TokenBadge` | `tokens: number; estimated?: boolean` | `tabular-nums rounded-full`; "est." when estimated |
| `CodePreviewFrame` | `label, children, className?` | Focusable scroll region |
| `CopyButton` | `value: string; label?: string; disabled?` | Handles clipboard rejection with an error toast |
| `EmptyState` | `title, description, action?` | Says what to do next |
| `ErrorState` | `message, requestId?, onRetry?` | `role="alert"` |
| `AnimatedCount` | `from, to, format?` | Reduced motion shows `to` |

## 5. Component rules

- One exported component per file, named like the file. Target ≤150 lines; split above 200.
- Variants use `cva` with `variant` and `size`. No boolean style props (`isBlue`, `isBig`).
- Every visual component accepts `className` and merges it with `cn()`.
- Props are explicit interfaces. No `...any`, no passing whole API responses when two fields are needed.
- Copy: sentence case, verb-first buttons, and the same verb in the toast ("Save version" → "Saved v2").
- No new abstraction until a second real consumer exists.

## 6. Definition of done

- [ ] Typed; no `any`, no non-null `!`
- [ ] Loading, empty, error and populated states exist where data can vary
- [ ] No horizontal scroll at 320, 360, 768, 1280, 1440
- [ ] Tested with a 200-character unbroken string and 100 list items
- [ ] Light and dark both checked
- [ ] Keyboard-only use works; focus visible; targets ≥44px on mobile
- [ ] Reduced motion honored
- [ ] No console errors or hydration warnings
- [ ] Tests from `TESTING_AND_QA.md` pass
