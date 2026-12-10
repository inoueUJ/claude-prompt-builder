---
trigger: glob
globs: src/views/**/*.vue, src/components/**/*.vue, src/styles/**/*.css
description: Human-first UI/UX information density budgets and Progressive Disclosure rules for Agentic Playbook
---

# UI/UX Design Principles & Visual Density Budget

AI agents naturally bias toward mechanical completeness ("show every field, every badge, every paragraph on screen at once"). Humans experience that as visual noise and cognitive overload. Enforce the following quantitative budgets whenever editing views, components, or styles.

## 1. Richness in Depth, Minimalism on the Surface (Progressive Disclosure)
- **Content growth must NOT increase first-viewport density.** Adding more prompts, steps, or references must never make a page taller or noisier at first glance.
- **Single-focus expansion for multi-step flows**: Never render 5+ dense workflow step cards fully expanded in a single vertical wall. Use a **Master-Detail layout** (step list on left, active step detail on right) or a **single-open accordion** so the user focuses on 1 step at a time while seeing the whole sequence at a glance.
- **Keep secondary details collapsible**: Official citations (`CitationList`), quality check breakdowns (`QualityChecklistPanel`), tips, and pitfalls must default to compact 1-line indicators and expand on demand (except active `warn` alerts, which may surface immediately).

## 2. Quantitative UI Budgets (Hard Caps)
- **Cards in catalogs/lists**: Maximum **4 visual elements per card**:
  1. Concise title (1 line)
  2. One-line "when to use" summary (max ~40 Japanese chars / 2 lines clamped)
  3. At most **1** primary key chip (e.g., `/browser` or `CLAUDE.md`) — never stack 3+ badges on a single card
  4. Compact action bar (`即コピー` / `開く`)
- **Prose cap**: Maximum **2 lines** per descriptive paragraph in UI chrome. If an explanation takes 3+ lines, replace prose with a **visual diagram, flow stepper, directory tree, or side-by-side table**, or move the detail behind a disclosure toggle.
- **Above-the-fold clarity (1440x900 & 390x844)**: Within 3 seconds on any page, the user must immediately see the primary interactive content—never force scrolling past 3 rows of filter pills or intro walls before the first actionable card/step appears.
- **Zero layout jitter**: Never apply `transform: translateY(...)` on hover to cards containing clickable buttons or links; use border/shadow emphasis only.

## 3. Search & Navigation at Scale
- Support scaling from 24 to 60+ templates by relying on **curated focus views** (tabs/categories) and **fast cross-cutting search (`⌘K` / instant filter)** rather than dumping every item into an undifferentiated grid.
- Keep navigation labels short (2–5 Japanese characters) so desktop and 390px mobile headers stay clean and scannable without clipping.

## 4. Verification Standard for UI Changes
- Mechanical checks (`npm run type-check`, `npm run test:unit -- --run`, `npm run build`, 0 console errors, 0 horizontal overflow) are **necessary but NOT sufficient**.
- Always verify visually with `/browser` at both Desktop (`1440x900`) and Mobile (`390x844`) using realistic first-time-user scenarios, and evaluate whether a human can identify the next action within 3 seconds without reading paragraphs.
