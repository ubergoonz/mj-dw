# Repository guidance

## Commands

Run from the repository root unless noted. CI uses Node.js 22. The app and
documentation site have separate npm dependency trees and lockfiles.

| Task | Command |
| --- | --- |
| Install app and docs dependencies | `npm ci && npm ci --prefix docs-site` |
| Start app and docs together | `npm run dev` |
| Start only the app | `npm run dev:app` |
| Start only the docs | `npm run dev:docs` |
| Lint the app | `npm run lint` |
| Run all tests once | `npx vitest run` |
| Run one test file | `npx vitest run src/lib/fanPayout.test.ts` |
| Run one named test | `npx vitest run src/lib/fanPayout.test.ts -t "uses the base pair"` |
| Type-check and build the app | `npm run build` |
| Build the docs | `npm run build:docs` |
| Type-check the docs | `npm run typecheck --prefix docs-site` |
| Build the combined deployment | `npm run build:all` |
| Preview the built app | `npm run preview` |

Tests are colocated as `src/lib/*.test.ts` and use Vitest imports. Root linting
excludes `docs-site/`; the app build also has its own TypeScript scope.
The deployment workflow runs a production dependency audit, lint, Vitest, then
the combined build.

## Architecture

- This is a client-side React/TypeScript Mahjong toolkit, built with Vite.
  `src/main.tsx` installs `HashRouter`; `src/App.tsx` defines tool routes inside
  the shared error boundary and route-chrome behavior. Preserve hash routing
  and Vite's `/mj-dw/` base for GitHub Pages.
- Route-level components in `src/pages/` own interaction state and presentation;
  game calculations and text generators live in `src/lib/`. Keep calculations
  callable independently of React, as the existing logic tests do.
- `src/lib/utilities.ts` is the shared navigation and tool-version registry.
  It feeds the utilities menu, route titles, and version resolution. Add a new
  tool to both this registry and `src/App.tsx`; reuse the page-header components
  (`Brand`, `VersionBadge`, `UtilityMenu`, `HelpDialog`) and `Footer`.
- Shared styling starts in `src/styles/styles.css` and `dice.css`, imported by
  the entry point; pages import additional feature CSS and reuse shared shell,
  panel, and field classes.
- Persistence is local to the browser. `usePersistentState` delegates to the
  guarded JSON storage helpers in `src/lib/storage.ts`. Shared browser
  capabilities also have helpers: `clipboard.ts`, `CopyActions`, and `haptics.ts`.
- `docs-site/` is a standalone Docusaurus project. `build:all` builds both
  projects and copies `docs-site/build/` into `dist/docs/`, serving the app at
  `/mj-dw/` and docs at `/mj-dw/docs/`.

## Repository conventions

- Use `usePersistentState` with a shape validator for saved UI state. Storage
  helpers add the `mj-dw:` prefix; keys carry a schema suffix such as
  `player-results:v1`. Bump that suffix for incompatible saved-data changes.
- Tool versions live in `src/lib/utilities.ts`; the app release version lives
  in root `package.json`. Follow README's **Versioning** section: bump affected
  tools for behavior changes or visual fixes and record
  `#### <tool label> v<version>` headings in `CHANGELOG.md`. App releases need
  `## [X.Y.Z] - YYYY-MM-DD` headings. `src/lib/utilities.test.ts` enforces these
  links. Vite injects app version, Git SHA, and build date into version badges.
- For Mahjong rules, tai values, waits, tile examples, payouts, or catalogue
  changes, read `.github/skills/mahjong-expert/SKILL.md` first. Use **台 / Tai**
  in visible text, generated copy, docs, and new comments; preserve existing
  Chinese tool labels and configurable house-rule distinctions.
- `src/data/specialHands.json` owns special-hand content; `SpecialHands.tsx`
  renders it and `mahjongTileImage.ts` generates shared tile images. Catalogue
  edits must satisfy the skill's hand/winning-tile checks and update
  `docs-site/docs/features/special-hands.mdx`.
- When a tool changes, update its `docs-site/docs/features/` guide; update
  `docs-site/docs/intro.mdx` for cross-cutting changes. For changed UI, follow
  `docs-site/README.md` to refresh screenshots: serve a built app with
  `npm run preview`, then run `npm run docs:screenshots` in another terminal.
  The screenshot script uses local Google Chrome through `playwright-core`.
