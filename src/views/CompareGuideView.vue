<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, ChevronDown, ChevronUp, ExternalLink, ShieldCheck } from 'lucide-vue-next'
import { PLATFORM_COMPARISON_ROWS } from '@/data/cheatsheets/comparison'
import { VERIFIED_DATE } from '@/data/platforms'
import { getUniqueCitationsByPlatform } from '@/data/registry'

const claudeCitations = getUniqueCitationsByPlatform('claude')
const agyCitations = getUniqueCitationsByPlatform('agy')
const totalCitations = claudeCitations.length + agyCitations.length

const showAllRefs = ref(false)
</script>

<template>
  <div class="compare-page page-shell">
    <header class="page-header">
      <span class="trust-kicker">
        <ShieldCheck :size="14" />
        <span>公式一次ドキュメント比較ガイド（確認済: {{ VERIFIED_DATE }}）</span>
      </span>
      <h1 class="page-title">Claude Code vs Antigravity (AGY) 使い分けガイド</h1>
      <p class="page-intro">
        設計思想・初期セットアップ・<code class="ap-code-inline">.md</code> 設定ファイル・検証ループの違いを3秒で俯瞰できます。
      </p>
    </header>

    <!-- 1. Responsive Visual Comparison (Desktop tinted table / Mobile stacked cards — ZERO overflow) -->
    <section class="guide-section">
      <h2>1. ひと目で分かる比較マトリクス</h2>

      <!-- Desktop Table -->
      <div class="desktop-table ap-table-wrap">
        <table class="ap-table">
          <thead>
            <tr>
              <th>観点</th>
              <th class="th-claude">Claude / Claude Code</th>
              <th class="th-agy">Antigravity (AGY)</th>
              <th>公式根拠</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in PLATFORM_COMPARISON_ROWS" :key="row.id">
              <td class="col-dim">{{ row.dimension }}</td>
              <td class="td-claude">{{ row.claude }}</td>
              <td class="td-agy">{{ row.agy }}</td>
              <td class="col-links">
                <a
                  v-for="cite in row.citations"
                  :key="cite.url"
                  :href="cite.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="cite-link"
                >
                  <span>{{ cite.title }}</span>
                  <ExternalLink :size="11" />
                </a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile Stacked Cards (< 768px) -->
      <div class="mobile-compare-cards">
        <article
          v-for="row in PLATFORM_COMPARISON_ROWS"
          :key="`m-${row.id}`"
          class="m-cmp-card surface-card"
        >
          <h3 class="m-cmp-dim">{{ row.dimension }}</h3>
          <div class="m-cmp-block m-cmp-claude">
            <span class="m-cmp-tag">Claude / Claude Code</span>
            <p>{{ row.claude }}</p>
          </div>
          <div class="m-cmp-block m-cmp-agy">
            <span class="m-cmp-tag">Antigravity (AGY)</span>
            <p>{{ row.agy }}</p>
          </div>
          <div class="m-cmp-refs">
            <a
              v-for="cite in row.citations"
              :key="`mc-${cite.url}`"
              :href="cite.url"
              target="_blank"
              rel="noopener noreferrer"
              class="cite-link"
            >
              <span>{{ cite.title }}</span>
              <ExternalLink :size="11" />
            </a>
          </div>
        </article>
      </div>
    </section>

    <!-- 2. Same Task Side-by-Side -->
    <section class="guide-section">
      <h2>2. 同じタスクの書き分け実例</h2>
      <div class="task-compare-grid">
        <article class="task-card surface-card">
          <h3>曖昧な新規機能を 0→1 で設計する</h3>
          <div class="dual-cols">
            <div class="dual-col dual-claude">
              <span class="dual-tag">Claude Code</span>
              <p>インタビュー駆動で <code class="ap-code-inline">SPEC.md</code> 作成 → <code class="ap-code-inline">/clear</code> 後に実装。</p>
              <router-link to="/claude/prompts/spec-interview" class="dual-link">
                <span>Claude テンプレート</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
            <div class="dual-col dual-agy">
              <span class="dual-tag">Antigravity (AGY)</span>
              <p><code class="ap-code-inline">/plan /grill-me</code> で壁打ち → <code class="ap-code-inline">Implementation Plan</code> にコメント承認。</p>
              <router-link to="/agy/prompts/plan-grill-me" class="dual-link">
                <span>AGY テンプレート</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
          </div>
        </article>

        <article class="task-card surface-card">
          <h3>設計書やPR差分を敵対レビューする</h3>
          <div class="dual-cols">
            <div class="dual-col dual-claude">
              <span class="dual-tag">Claude Code</span>
              <p>XMLで報告基準を明示し、別セッション／Fresh-Eyes Subagent で網羅監査。</p>
              <router-link to="/claude/prompts/code-adversarial-review" class="dual-link">
                <span>Claude 敵対レビュー</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
            <div class="dual-col dual-agy">
              <span class="dual-tag">Antigravity (AGY)</span>
              <p><code class="ap-code-inline">/diff</code>＋編集禁止制約＋機械テスト実行を末尾 Verification にして Critic 監査。</p>
              <router-link to="/agy/prompts/pr-adversarial-review" class="dual-link">
                <span>AGY 敵対レビュー</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
          </div>
        </article>

        <article class="task-card surface-card">
          <h3>プロジェクト規約と反復手順を資産化する</h3>
          <div class="dual-cols">
            <div class="dual-col dual-claude">
              <span class="dual-tag">Claude Code</span>
              <p><code class="ap-code-inline">/init</code> で生成した <code class="ap-code-inline">CLAUDE.md</code> を200行未満に絞り、例外ゼロ規約は Hooks へ。</p>
              <router-link to="/claude/prompts/claude-md-setup" class="dual-link">
                <span>CLAUDE.md テンプレート</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
            <div class="dual-col dual-agy">
              <span class="dual-tag">Antigravity (AGY)</span>
              <p><code class="ap-code-inline">AGENTS.md</code>＋4種 trigger 付き <code class="ap-code-inline">.agents/rules/</code>＋<code class="ap-code-inline">/learn</code> で還流。</p>
              <router-link to="/agy/prompts/agy-rules-setup" class="dual-link">
                <span>AGENTS.md / Rules</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 3. Collapsible Full Verified Official References (Saves ~1,800px of visual noise) -->
    <section class="guide-section">
      <div class="refs-accordion surface-card">
        <button
          id="toggle-all-official-refs"
          type="button"
          class="refs-trigger"
          :aria-expanded="showAllRefs"
          @click="showAllRefs = !showAllRefs"
        >
          <ShieldCheck :size="16" class="refs-icon" />
          <span class="refs-title">
            参照している一次公式ドキュメント一覧（全 {{ totalCitations }} 件・自動監視対象）
          </span>
          <ChevronUp v-if="showAllRefs" :size="16" class="refs-chevron" />
          <ChevronDown v-else :size="16" class="refs-chevron" />
        </button>

        <div v-if="showAllRefs" class="refs-body">
          <div class="refs-grid">
            <div class="ref-col">
              <h3>Claude / Anthropic 公式（{{ claudeCitations.length }}件）</h3>
              <ul class="ref-list">
                <li v-for="c in claudeCitations" :key="c.url">
                  <a :href="c.url" target="_blank" rel="noopener noreferrer" class="cite-link">
                    <span>{{ c.title }}</span>
                    <ExternalLink :size="12" />
                  </a>
                </li>
              </ul>
            </div>

            <div class="ref-col">
              <h3>Google Antigravity (AGY) 公式（{{ agyCitations.length }}件）</h3>
              <ul class="ref-list">
                <li v-for="c in agyCitations" :key="c.url">
                  <a :href="c.url" target="_blank" rel="noopener noreferrer" class="cite-link">
                    <span>{{ c.title }}</span>
                    <ExternalLink :size="12" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.compare-page {
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.page-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.trust-kicker {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--success);
}

.page-title {
  font-size: clamp(1.38rem, 2.5vw, 1.85rem);
}

.page-intro {
  max-width: 760px;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.guide-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.guide-section h2 {
  font-size: 1.1rem;
}

.col-dim {
  font-weight: 700;
  min-width: 155px;
  color: var(--text-primary);
}

.th-claude {
  background: var(--claude-soft) !important;
  color: var(--claude-text) !important;
}

.th-agy {
  background: var(--agy-soft) !important;
  color: var(--agy-text) !important;
}

.td-claude {
  background: color-mix(in srgb, var(--claude-soft) 35%, var(--bg-surface));
}

.td-agy {
  background: color-mix(in srgb, var(--agy-soft) 35%, var(--bg-surface));
}

.col-links {
  min-width: 170px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.cite-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--accent-text);
}

.cite-link:hover {
  text-decoration: underline;
}

/* Mobile Stacked Comparison Cards */
.mobile-compare-cards {
  display: none;
  flex-direction: column;
  gap: 12px;
}

.m-cmp-card {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.m-cmp-dim {
  font-size: 0.94rem;
}

.m-cmp-block {
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.m-cmp-claude {
  background: var(--claude-soft);
  border: 1px solid var(--claude-border);
}

.m-cmp-agy {
  background: var(--agy-soft);
  border: 1px solid var(--agy-border);
}

.m-cmp-tag {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-primary);
}

.m-cmp-refs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 4px;
}

.task-compare-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.task-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task-card h3 {
  font-size: 0.94rem;
}

.dual-cols {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.dual-col {
  padding: 11px 12px;
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.81rem;
  color: var(--text-secondary);
  flex: 1;
}

.dual-claude {
  background: var(--claude-soft);
  border: 1px solid var(--claude-border);
}

.dual-agy {
  background: var(--agy-soft);
  border: 1px solid var(--agy-border);
}

.dual-tag {
  font-size: 0.71rem;
  font-weight: 700;
  color: var(--text-primary);
}

.dual-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  font-weight: 700;
  margin-top: auto;
}

.dual-claude .dual-link {
  color: var(--claude-text);
}

.dual-agy .dual-link {
  color: var(--agy-text);
}

.dual-link:hover {
  text-decoration: underline;
}

/* Collapsible Official References */
.refs-accordion {
  overflow: hidden;
}

.refs-trigger {
  width: 100%;
  border: none;
  background: transparent;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  cursor: pointer;
}

.refs-trigger:hover {
  background: var(--bg-subtle);
}

.refs-icon {
  color: var(--success);
  flex-shrink: 0;
}

.refs-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-primary);
}

.refs-chevron {
  margin-left: auto;
  color: var(--text-muted);
}

.refs-body {
  padding: 16px 18px 18px;
  border-top: 1px solid var(--border-subtle);
}

.refs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.ref-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ref-col h3 {
  font-size: 0.88rem;
}

.ref-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

@media (max-width: 1024px) {
  .task-compare-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .desktop-table {
    display: none;
  }

  .mobile-compare-cards {
    display: flex;
  }

  .refs-grid {
    grid-template-columns: 1fr;
  }
}
</style>
