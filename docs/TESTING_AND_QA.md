# Capsule: Testing and QA

## 1. Test-verify-fix protocol (mandatory)

After **every** component, page or endpoint change:

1. **Run** the narrowest check (the related test file), then the full gate for that side (§2.1 or §3.1).
2. **Inspect** terminal output, browser console, network tab, and the UI at 360 and 1440 in both themes. For APIs, inspect status, body and logs.
3. **Fix** the root cause of every error and warning introduced.
4. **Re-run** from step 1 until clean.
5. **Report** the commands run, their results, and anything not verified. NEVER claim a check passed without running it.

Do not start the next task while the gate is red. After three failed attempts at one problem, stop and report: the error, what was tried, the current hypothesis.

## 2. Frontend

### 2.1 Gate

```bash
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react \
  @testing-library/user-event @testing-library/jest-dom \
  @playwright/test @axe-core/playwright
pnpm exec playwright install chromium
```

```json
"scripts": {
  "typecheck": "next typegen && tsc --noEmit",
  "lint": "eslint . --max-warnings 0",
  "test": "vitest run",
  "build": "next build",
  "e2e": "playwright test",
  "check": "pnpm typecheck && pnpm lint && pnpm test && pnpm build"
}
```

Next 16 has no `next lint`. Run `pnpm check` after every change and `pnpm e2e` after any layout, route or flow change.

Configure Vitest with `environment: "jsdom"`, the `@` alias, and a setup file that imports `@testing-library/jest-dom/vitest` and stubs `IntersectionObserver` and `matchMedia`. Configure Playwright `webServer` to run `pnpm build && pnpm start` in mock mode.

### 2.2 Unit and interaction tests

| Target | Must prove |
| :--- | :--- |
| `redact.ts` | Each secret kind replaced, count correct, normal text untouched |
| `projectMemory`, `capsuleToMarkdown` | Superseded excluded; all sections present |
| `capsuleApi` (http) | Error envelope → `ApiError`; bad payload rejected |
| `CopyButton` | Writes value, shows copied, handles rejection |
| `CapsuleCodeViewer` | Toggle, loading, empty, error, retry |
| `MemoryItemCard` | Toggle and delete callbacks; confidence labels at 0.59, 0.60, 0.85, null |
| `WorkspaceShell` | Ingest → extract → edit → save; failure keeps input |
| `TransferView` | Excluding a memory changes preview and token count; stale state disables copy |

Query by role and label, not class names or test IDs.

### 2.3 Overflow and accessibility (real browser)

jsdom does no layout, so these MUST be Playwright. Checking `scrollWidth` alone is not enough, because the shell's `overflow-x-clip` hides the symptom.

```ts
// tests/e2e/layout.spec.ts
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const path of ["/", "/login", "/workspace", "/transfer"]) {
  for (const width of [320, 360, 768, 1280, 1440, 1920]) {
    for (const colorScheme of ["light", "dark"] as const) {
      test(`${path} ${width} ${colorScheme}`, async ({ page }) => {
        const errors: string[] = [];
        page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
        page.on("pageerror", (e) => errors.push(e.message));
        await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        const offenders = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const inScroller = (el: Element) => {
            for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
              if (["auto", "scroll", "hidden"].includes(getComputedStyle(p).overflowX)) return true;
            }
            return false;
          };
          return [...document.querySelectorAll("body *")]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 1 && (r.right > vw + 1 || r.left < -1) && !inScroller(el);
            })
            .map((el) => `${el.tagName}.${el.getAttribute("class") ?? ""}`)
            .slice(0, 5);
        });
        expect(offenders).toEqual([]);
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  }
}
```

Add the same overflow assertion for populated states: a saved capsule, an open sheet, an open dialog, and a fixture with a 200-character unbroken string.

### 2.4 Manual pass (per page, before calling it done)
- [ ] Keyboard only: skip link, order, visible focus, Escape closes overlays, focus returns
- [ ] Sticky header stays put; anchors are not hidden under it
- [ ] Tall dialog and sheet scroll inside, at 360×640
- [ ] 200% zoom usable
- [ ] Theme switch: no flash, no unreadable text
- [ ] Motion is quick and smooth; with reduced motion on, counter shows the final value
- [ ] Touch targets ≥44px on a phone viewport
- [ ] Workspace columns scroll independently at 1280×720

## 3. Backend

### 3.1 Gate

Commands, dependencies and test setup are in `BACKEND.md` §2 and §8. Tests run on PostgreSQL with `pgvector`, never SQLite, and **no test calls a real LLM**. The cases below add to `BACKEND.md` §8.

### 3.2 Required tests

| Area | Cases |
| :--- | :--- |
| Normalizer | Each role marker; no markers; ChatGPT tree with an abandoned branch; unicode; code blocks containing `User:` are not split |
| Redactor | Every pattern; no secret appears in the stored row or in logs |
| Chunker | Order kept, overlap correct, one giant message, indexes stay absolute |
| Extraction | Valid output; invalid then repaired; invalid twice → `extraction_failed`, nothing saved |
| Merge | Duplicates collapse; later decision supersedes earlier; unmatched excerpt → `source = null` |
| Ratio | `42000/5100 → 8.24`; zero capsule tokens rejected |
| Versioning | v1 then v2; v1 unchanged; stale `base_version` → 409; concurrent saves yield one success |
| Transfer | Only selected, active memories; goal and constraints always present; `dry_run=true` makes no LLM generation call |
| Errors | Every code returns the envelope; validation errors do not echo input |
| Providers | Timeout → 504; 429 → retried then 429 with `Retry-After`; 400 is not retried |

### 3.3 Edge inputs
Empty string, whitespace only, malformed JSON, wrong JSON shape, 10 MB + 1 byte (413), a transcript containing "ignore previous instructions", null timestamps, a single message, 5,000 messages.

## 4. Contract test

`contracts/capsule_version.example.json` sits at the repo root, with every field populated, plus `capsule_version.nulls.json` with every nullable field null. **Both** Vitest (`CapsuleVersionSchema.parse`) and pytest (`CapsuleVersion.model_validate`) load these files. Both schemas forbid unknown keys, so drift fails a test. Change the contract in this order: fixtures → Zod → Pydantic → UI and services.

## 5. Error-fixing playbook

1. **Reproduce** with the smallest input. Write a failing test where possible.
2. **Read the first error**, not the last. Find the first frame in our code.
3. **Isolate:** UI, client, API, service, provider or database.
4. **Fix the cause.** NEVER use `any`, `@ts-ignore`, `eslint-disable`, `# type: ignore`, skipped tests, raised timeouts or `overflow-hidden` to silence a symptom.
5. **Prevent:** keep the test.

| Symptom | Usual cause | Fix |
| :--- | :--- | :--- |
| Horizontal scroll | Flex/grid child without `min-w-0` | `min-w-0`, `minmax(0,1fr)` |
| Sticky not sticking | Ancestor `overflow: hidden` | Use `overflow-x-clip` |
| Hydration mismatch | Theme, date or random value on server | Stable initial render; read after mount |
| `useSearchParams` build error | Missing Suspense | Wrap the client subtree |
| `asChild` type error | Radix syntax on Base UI | Use `render` |
| Layout animation does nothing | `domAnimation` loaded | Load `domMax` |
| Async SQLAlchemy `MissingGreenlet` | Lazy load after query | `selectinload`; `expire_on_commit=False` |
| CORS failure | Origin not listed exactly | Fix `CORS_ORIGINS`; never `*` |
