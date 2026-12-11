<script setup lang="ts">
import { ref } from 'vue'
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
} from 'lucide-vue-next'
import {
  HARNESS_ANTIPATTERN_ROWS,
  HARNESS_QUADRANTS,
  PLATFORM_COMPARISON_ROWS,
} from '@/data/cheatsheets/comparison'
import { VERIFIED_DATE } from '@/data/platforms'
import {
  getCrossPlatformResearchCitations,
  getUniqueCitationsByPlatform,
} from '@/data/registry'

const claudeCitations = getUniqueCitationsByPlatform('claude')
const agyCitations = getUniqueCitationsByPlatform('agy')
const researchCitations = getCrossPlatformResearchCitations()
const totalCitations =
  claudeCitations.length + agyCitations.length + researchCitations.length

const showAllRefs = ref(false)
</script>

<template>
  <div class="compare-page page-shell">
    <header class="page-header">
      <span class="trust-kicker">
        <ShieldCheck :size="14" />
        <span>公式一次ドキュメント＆2026実証データ比較ガイド（確認済: {{ VERIFIED_DATE }}）</span>
      </span>
      <h1 class="page-title">Claude Code vs Antigravity (AGY) 使い分けガイド</h1>
      <p class="page-intro">
        設計思想・プロンプト記法・<code class="ap-code-inline">.md</code> 設定ファイル・検証ループ・2026年ハーネスアンチパターンを俯瞰できます。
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
              <p>報告基準と除外条件を明示し、別セッション／Fresh-Eyes Subagent で網羅監査（生設計書貼付のみ XML 境界推奨）。</p>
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
          <h3>プロジェクト規約とハーネスを引き算で育てる</h3>
          <div class="dual-cols">
            <div class="dual-col dual-claude">
              <span class="dual-tag">Claude Code</span>
              <p><code class="ap-code-inline">CLAUDE.md</code> を200行未満に保ち、例外ゼロは Hooks へ。節目ごとに <code class="ap-code-inline">/doctor prompt-audit</code> で引き算。</p>
              <router-link to="/claude/prompts/claude-harness-audit" class="dual-link">
                <span>Claude ハーネス棚卸し</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
            <div class="dual-col dual-agy">
              <span class="dual-tag">Antigravity (AGY)</span>
              <p><code class="ap-code-inline">AGENTS.md</code>（上限 24 KB）＋<code class="ap-code-inline">trigger: glob</code>＋<code class="ap-code-inline">/learn</code> に加え、定期棚卸しでルール衝突を除去。</p>
              <router-link to="/agy/prompts/agy-harness-audit" class="dual-link">
                <span>AGY ハーネス棚卸し</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 3. Harness Engineering Principles & 2026 Anti-Patterns -->
    <section class="guide-section">
      <div class="section-head-row">
        <div>
          <h2>3. ハーネス設計の原則 ＆ 2026年アンチパターン（盛る前に疑う）</h2>
          <p class="section-sub">
            エージェント本体（Inner Harness）に対し、自分がリポジトリ側で整える環境（Outer Harness）は「決定的 vs 確率的」「事前 vs 事後」の2×2で分離し、モデル更新ごとに不要な松葉杖を削るのが2026年の定石です。
          </p>
        </div>
        <div class="audit-cta-pair">
          <router-link to="/claude/prompts/claude-harness-audit" class="ap-btn ap-btn-secondary ap-btn-sm">
            <span>Claude 棚卸し監査</span>
            <ArrowRight :size="13" />
          </router-link>
          <router-link to="/agy/prompts/agy-harness-audit" class="ap-btn ap-btn-secondary ap-btn-sm">
            <span>AGY 棚卸し監査</span>
            <ArrowRight :size="13" />
          </router-link>
        </div>
      </div>

      <!-- Compact 2x2 Outer Harness Matrix -->
      <div class="quadrant-grid">
        <article v-for="q in HARNESS_QUADRANTS" :key="q.id" class="quad-card surface-card">
          <div class="quad-badges">
            <span class="ap-badge">{{ q.axisTiming }}</span>
            <span class="ap-badge ap-badge-accent">{{ q.axisNature }}</span>
          </div>
          <h3 class="quad-title">{{ q.title }}</h3>
          <p class="quad-summary">{{ q.summary }}</p>
          <div class="quad-examples">
            <div class="quad-ex quad-ex-claude">
              <strong>Claude:</strong> {{ q.claudeExamples }}
            </div>
            <div class="quad-ex quad-ex-agy">
              <strong>AGY:</strong> {{ q.agyExamples }}
            </div>
          </div>
        </article>
      </div>

      <!-- Anti-Patterns Table (Desktop) -->
      <div class="desktop-table ap-table-wrap">
        <table class="ap-table">
          <thead>
            <tr>
              <th>やりがちな旧習慣（アンチパターン）</th>
              <th>実測された弊害（一次データ）</th>
              <th>2026年の推奨代替</th>
              <th>一次根拠</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in HARNESS_ANTIPATTERN_ROWS" :key="row.id">
              <td class="col-anti">
                <span class="anti-label">
                  <AlertTriangle :size="13" class="anti-icon" />
                  <span>{{ row.antiPattern }}</span>
                </span>
              </td>
              <td class="col-harm">{{ row.measuredHarm }}</td>
              <td>{{ row.alternative }}</td>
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

      <!-- Anti-Patterns Mobile Stacked Cards -->
      <div class="mobile-compare-cards">
        <article
          v-for="row in HARNESS_ANTIPATTERN_ROWS"
          :key="`m-${row.id}`"
          class="m-cmp-card surface-card"
        >
          <h3 class="m-cmp-dim anti-label">
            <AlertTriangle :size="14" class="anti-icon" />
            <span>{{ row.antiPattern }}</span>
          </h3>
          <div class="m-cmp-block m-cmp-warn">
            <span class="m-cmp-tag">実測された弊害</span>
            <p>{{ row.measuredHarm }}</p>
          </div>
          <div class="m-cmp-block m-cmp-ok">
            <span class="m-cmp-tag">2026年の推奨代替</span>
            <p>{{ row.alternative }}</p>
          </div>
          <div class="m-cmp-refs">
            <a
              v-for="cite in row.citations"
              :key="`ma-${cite.url}`"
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

    <!-- 4. Collapsible Full Verified Official & Primary References -->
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
            参照している一次公式ドキュメント・実証論文一覧（全 {{ totalCitations }} 件・自動監視対象）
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
              <h3>Google Antigravity / Gemini 公式（{{ agyCitations.length }}件）</h3>
              <ul class="ref-list">
                <li v-for="c in agyCitations" :key="c.url">
                  <a :href="c.url" target="_blank" rel="noopener noreferrer" class="cite-link">
                    <span>{{ c.title }}</span>
                    <ExternalLink :size="12" />
                  </a>
                </li>
              </ul>
            </div>

            <div v-if="researchCitations.length" class="ref-col ref-col-full">
              <h3>横断一次研究・技術記事（{{ researchCitations.length }}件）</h3>
              <ul class="ref-list ref-list-inline">
                <li v-for="c in researchCitations" :key="c.url">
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

/* Harness Engineering 2x2 Matrix & Anti-Patterns */
.section-head-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.section-sub {
  font-size: 0.84rem;
  color: var(--text-secondary);
  max-width: 780px;
  margin-top: 4px;
}

.audit-cta-pair {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.quadrant-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.quad-card {
  padding: 15px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quad-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.quad-title {
  font-size: 0.94rem;
}

.quad-summary {
  font-size: 0.81rem;
  color: var(--text-secondary);
  line-height: 1.55;
}

.quad-examples {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: auto;
  padding-top: 4px;
}

.quad-ex {
  font-size: 0.77rem;
  padding: 6px 9px;
  border-radius: var(--radius-xs);
  color: var(--text-secondary);
}

.quad-ex strong {
  color: var(--text-primary);
}

.quad-ex-claude {
  background: var(--claude-soft);
}

.quad-ex-agy {
  background: var(--agy-soft);
}

.col-anti {
  font-weight: 700;
  min-width: 195px;
  color: var(--text-primary);
}

.anti-label {
  display: inline-flex;
  align-items: flex-start;
  gap: 6px;
}

.anti-icon {
  color: var(--warning);
  margin-top: 2px;
  flex-shrink: 0;
}

.col-harm {
  color: var(--warning);
  font-weight: 500;
}

.m-cmp-warn {
  background: var(--warning-soft);
  border: 1px solid var(--warning-border);
}

.m-cmp-ok {
  background: var(--success-soft);
  border: 1px solid var(--success-border);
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

.ref-col-full {
  grid-column: 1 / -1;
  padding-top: 12px;
  border-top: 1px solid var(--border-subtle);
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

.ref-list-inline {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px 16px;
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

  .quadrant-grid,
  .refs-grid {
    grid-template-columns: 1fr;
  }
}
</style>
