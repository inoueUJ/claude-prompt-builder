# Agentic Playbook — Workspace Rules (AGENTS.md)

## Overview
Stateless Vue 3 + TypeScript + Pinia + Vue Router + Vanilla CSS SPA deployed on Cloudflare Pages (`public/_redirects`).
Provides official-citation-backed 0→1 / 1→N playbooks, cheatsheets, and situation prompt builders for **Claude / Claude Code** and **Google Antigravity (AGY)**.

## Commands
- Dev server: `npm run dev`
- Type check: `npm run type-check`
- Lint: `npx eslint .`
- Unit & SSOT integrity tests: `npm run test:unit -- --run`
- Single test file: `npx vitest run src/path/to/file.test.ts`
- Production build: `npm run build`
- Docs watch dry-run: `npm run docs:watch -- --dry-run`

## Non-Negotiable Architecture Rules
- **SSOT**: All playbooks, cheatsheets, prompts, categories, and citations live under `src/data/` and are aggregated in `src/data/registry.ts`. Never duplicate category/template registries in router or views.
- **Official Provenance Required**: Every playbook step, cheatsheet entry, and prompt template must include verified `OfficialCitation` entries (`title`, `url`, `section`, `claim`, `verifiedAt`). Never invent or guess official URLs or specs—mark unverified facts explicitly.
- **Stateless by Design**: Do not introduce `localStorage`, `sessionStorage`, or cookies for drafts/favorites unless explicitly requested. Keep drafts isolated per `${platform}:${id}` in memory.
- **Vanilla CSS Only**: Use CSS custom properties from `src/styles/tokens.css` (`[data-platform="claude"]` / `[data-platform="agy"]`). Do not add TailwindCSS or external UI component libraries.
- **Legacy URL Compatibility**: Preserve redirects in `src/data/legacyRedirects.ts` and `public/_redirects`.

## Verification Before Done
1. Run `npm run type-check`, `npx eslint .`, `npm run test:unit -- --run`, and `npm run build-only`.
2. For UI changes, follow `.agents/rules/ui-ux-principles.md` and verify on Desktop (1440px) and Mobile (390px) via `/browser`.
