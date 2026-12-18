# EduJournal — SDLC Outer Flow & Workspace Rules

This workspace (`7-3-N-3-7/api`) is the control-plane repository for **EduJournal — Generic Full-Stack SDLC** (GitHub Project #12: `https://github.com/orgs/7-3-N-3-7/projects/12`).

## 1. Multi-Repo Workspace Layout

- **Control-Plane (`.`)**: `7-3-N-3-7/api` — GitHub Issues, Gherkin `.feature` specs (`specs/features/`), OpenAPI SSOT (`specs/openapi/openapi.json`), SDLC core (`sdlc/core/`), and `.agents/`.
- **Backend (`./backend/`)**: `7-3-N-3-7/backend` — Java 17 / Spring Boot 3.2.5 (nested git repo, gitignored by `api`).
- **Frontend (`./frontend/`)**: `7-3-N-3-7/frontend` — TypeScript 5 / React 19 / Next.js 16 (nested git repo, gitignored by `api`).

When working on an issue:
- `@fullstack`: synchronize `feature/<id>-<slug>` branches and Draft/Ready PRs across `api`, `backend/`, and `frontend/`.
- `@backend-only`: synchronize `api` and `backend/` (`Frontend BDD = N/A`).
- `@ui-only`: synchronize `api` and `frontend/` (`Backend BDD = N/A`).

## 2. Canonical Outer Flow Order (Project #12)

Always follow the exact order defined in `sdlc.config.json` via the global `sdlc-outer-flow` skill and `outer-flow.mjs transition`:

```text
Backlog -> Spec Ready -> Invalid (Outer BDD) -> Inner TDD -> Valid Gate -> [STOP for human review & merge to dev] -> Done -> Released
```

- Never skip phases (e.g., never jump from `Spec Ready` to `Inner TDD` without first producing red Outer BDD failure evidence in `Invalid (Outer BDD)`).
- Always include the matching SDLC commit tag in feature-branch commits (`#<id> #spec`, `#<id> #bdd`, `#<id> #tdd`, `#<id> #valid`) so `.github/workflows/sdlc-commit-sync.yml` and `sdlc-verify-and-sync.yml` stay 100% synchronized.
- For Parent Issues with open Sub-Issues (`requireAllSubIssuesDone: true`): complete each Sub-Issue bottom-up on `feature/<child>-<slug>` branched from `feature/<parent>-<slug>`, merge green Sub-Issue PRs into `feature/<parent>-<slug>`, mark the Sub-Issue `Done`, and only then advance the Parent Issue to `Valid Gate` with a Ready PR targeting `dev`.

## 3. Mandatory Verification Gates Before `Valid Gate`

Before transitioning any issue from `Inner TDD` to `Valid Gate` and marking its Draft PR Ready for Review:
1. **Backend** (when `@fullstack` or `@backend-only`):
   - JUnit 5 + Cucumber-JVM BDD scenarios 100% passing.
   - JaCoCo coverage **100%** across all 6 counters (Line, Branch, Instruction, Complexity, Method, Class).
   - OpenAPI spec exported cleanly (`backend/target/openapi/openapi.json`).
2. **OpenAPI SSOT Contract Parity**:
   - Run `npm run sdlc:sync-contracts` (if contract changed) and verify `npm run sdlc:verify-contracts` passes (matching `// @openapi-sha256:` header in `frontend/src/generated/api-types.ts`).
3. **Frontend** (when `@fullstack` or `@ui-only`):
   - TypeScript (`tsc`) compiles cleanly.
   - Vitest unit tests pass with **100%** Istanbul coverage across all 4 counters (Line, Statement, Function, Branch).
   - Next.js build + Playwright Cucumber BDD scenarios 100% passing.
4. **SDLC Core & CI**:
   - Ensure Draft PR GitHub Actions checks (`SDLC Full-Stack Gate`) are green before calling `outer-flow.mjs pr-ready`.

## 4. Code & Documentation Symmetry

- Maintain 1:1 architectural symmetry between Java 17 Backend and TypeScript/React Frontend vertical slices.
- Preserve **Stil A** architectural comment headers (`@Spejler:`, `[Class: ...]`, `[Service: ...]`, `[Component: ...]`, etc.) on new or modified source files.

## 5. Protected Branch Boundaries

- **NEVER** commit, push, force-push, rebase, or merge into `dev` or `main` in `api`, `backend/`, or `frontend/`.
- Always stop at `Valid Gate` with Ready-for-Review PR(s) targeting `dev` and let the user review and merge.
