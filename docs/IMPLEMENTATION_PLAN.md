# Capsule: Implementation Plan

## 1–4. Architecture, contract, pipeline, providers

These now live in `SYSTEM_ARCHITECTURE.md`, `API_SPECIFICATION.md`, `BACKEND.md` §4–5 and `DATABASE.md`.

## 5. Mock-to-live swap

1. Phase 1 fixtures satisfy the Zod schemas.
2. Phase 2 Pydantic models pass the contract test against the same fixtures.
3. Implement `httpCapsuleApi` one method at a time, in order: auth → projects → ingest → extract and jobs → memories → capsules → transfer.
4. Set `NEXT_PUBLIC_API_MODE=live` and restart. No component changes. If a component must change, fix the contract.
5. Keep mock mode working: it is the demo fallback.

Mock data created in the browser lives in memory and is lost on reload. That is expected.

## 6. Roadmap

Each day ends with all checks green and a commit.

| Phase | Days | Work | Exit criteria |
| :--- | :--- | :--- | :--- |
| 1 | 1 | Scaffold, tokens, fonts, themes, lint and test tooling | Checks run on an empty app |
| | 2 | `types/`, fixtures, `capsuleApi` + mock, shared components, header, footer | Fixtures parse |
| | 3–4 | Landing sections, one at a time | No overflow at six widths |
| | 5 | `/workspace` | Full mock flow to a saved version |
| | 6 | `/transfer` | Copy and download work |
| 2 | 7 | Compose DB, migration, config, errors, auth, projects | Isolation tests pass |
| | 8 | Ingest, redaction, fake provider, chunker, jobs | Job completes with fake |
| | 9 | Extractor, memory service, retriever | Supersession test passes |
| | 10 | Compressor, capsules, export, dry-run transfer | Contract tests pass |
| 3 | 11 | Gemini and OpenAI adapters, live transfer | One real extraction each |
| | 12 | Live swap, `/login`, error states | E2E passes in both modes |
| 4 | 13 | Evaluate 3–5 long conversations | Results table filled |
| | 14 | Fixes, demo script, lock API contract and CORS | Demo runs twice without a fault |

**If behind:** follow the cut order in `BACKEND.md` §9. Never cut versioning, isolation, provenance, redaction or tests.

### Evaluation (Day 13)
Before running Capsule on each conversation, hand-write its key facts (decisions, constraints, open tasks). Then record:

| Conversation | Source tokens | Capsule tokens | Ratio | Facts kept | Wrong or invented | Superseded handled |

Targets: ≥90% of decisions and constraints kept, 0 invented decisions, ratio reported honestly. Also paste each handoff into the target model and ask it to state the stack, the latest decisions and the next task.

## 7. Phase 5: Chrome extension (after the prototype)

```text
Side panel (React) ⇄ Service worker ⇄ FastAPI
                          ⇅  chrome.scripting, on click only
                     Content script on the active AI chat tab
```

- API details: `SYSTEM_ARCHITECTURE.md` §5.
- **Manifest V3.** Permissions: `sidePanel`, `activeTab`, `scripting`, `storage`. `host_permissions`: the API origin only. Use `activeTab` for page access; no `<all_urls>`.
- **Side panel:** pick project and version, preview, capture, inject.
- **Capture:** explicit click; extracts `[{role, content, timestamp}]`, shows a preview and redaction count, then uploads on confirm.
- **Inject:** fills the composer and **never submits**. Composers are often `contenteditable`, so verify the text landed; otherwise copy to clipboard and say so.
- **Selectors:** one `selectors.ts` map per site with a version and fixture HTML tests. Zero matches → "This page layout isn't recognized. Paste the chat instead."
- **Service worker:** it can stop at any time. Keep state in `chrome.storage`, register listeners at top level.
- **Keys:** provider keys stay on the server. None in the extension.

Privacy checklist: no background scraping · no capture without a click · preview before upload · redaction on · no analytics on content · delete-project available · privacy note states what is sent to which provider.

Authentication, isolation, deletion and rate limiting are already part of the MVP; verify them before any public release.

## 8. Risk register

| Risk | Likelihood / impact | Mitigation | Signal |
| :--- | :--- | :--- | :--- |
| LLM schema drift | High / High | Strict extraction schema, one repair, version field, fake provider | Parse failures in logs |
| Invented or lost decisions | Medium / High | Provenance check, human review before save, evaluation set | "Unverified source" count |
| Long context limits | High / Medium | Message-boundary chunking, 10 MB cap | Latency, 413s |
| Job lost on restart | Medium / Medium | Heartbeat, mark failed, re-run; one instance | Failed "interrupted" jobs |
| Model retired or SDK change | Medium / Medium | IDs in env, adapters isolated | Provider 404 |
| Secrets or private data uploaded | Medium / High | Two-side redaction, no content logs, local only | Redaction tests |
| Prompt injection in transcript | Medium / Medium | Delimiters, no tools, human review | Review finds instructions as "facts" |
| DOM selectors break | High / Medium | Selector map, paste fallback | Capture returns zero |
| Solo scope creep | High / High | Cut order above; defer list from the context doc | Day exit criteria missed |
