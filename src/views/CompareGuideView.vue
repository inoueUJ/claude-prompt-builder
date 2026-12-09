<script setup lang="ts">
import { ArrowRight, ExternalLink, Radar, ShieldCheck } from 'lucide-vue-next'
import { PLATFORM_COMPARISON_ROWS } from '@/data/cheatsheets/comparison'
import { VERIFIED_DATE } from '@/data/platforms'
import { getUniqueCitationsByPlatform } from '@/data/registry'

const claudeCitations = getUniqueCitationsByPlatform('claude')
const agyCitations = getUniqueCitationsByPlatform('agy')
</script>

<template>
  <div class="compare-page page-shell">
    <header class="page-header">
      <span class="ap-badge ap-badge-success">
        <ShieldCheck :size="13" />
        <span>公式一次ドキュメント比較ガイド（確認済: {{ VERIFIED_DATE }}）</span>
      </span>
      <h1 class="page-title">Claude / Claude Code vs Antigravity (AGY) 設計思想＆使い分けガイド</h1>
      <p class="page-intro">
        両方を使い分ける開発者が迷わないために、「何が共通で、何が根本的に違うのか」「同じタスクをそれぞれどう頼むべきか」「どうやって鮮度と正確性を保つか」を公式一次情報ベースで整理しました。
      </p>
    </header>

    <!-- 1. Comparison Matrix -->
    <section class="guide-section">
      <h2>1. 設計思想・セットアップ・資産化 比較マトリクス</h2>
      <div class="ap-table-wrap">
        <table class="ap-table">
          <thead>
            <tr>
              <th>観点</th>
              <th>Claude / Claude Code</th>
              <th>Antigravity (AGY)</th>
              <th>一次出典</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in PLATFORM_COMPARISON_ROWS" :key="row.id">
              <td class="col-dim">{{ row.dimension }}</td>
              <td>{{ row.claude }}</td>
              <td>{{ row.agy }}</td>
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
    </section>

    <!-- 2. Same Task Comparison -->
    <section class="guide-section">
      <h2>2. 同じタスクを Claude と AGY でどう書き分けるか</h2>
      <div class="task-compare-grid">
        <article class="task-card surface-card">
          <h3>例1：曖昧な新規機能を 0→1 で設計する</h3>
          <div class="dual-cols">
            <div class="dual-col dual-claude">
              <span class="dual-tag">Claude Code</span>
              <p>インタビュー駆動で質問させ <code class="ap-code-inline">SPEC.md</code> を作成 → <code class="ap-code-inline">/clear</code> 後に新セッションで実装。</p>
              <router-link to="/claude/prompts/spec-interview" class="dual-link">
                <span>Claude テンプレートを開く</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
            <div class="dual-col dual-agy">
              <span class="dual-tag">Antigravity (AGY)</span>
              <p><code class="ap-code-inline">/plan /grill-me</code> で1問1答 → <code class="ap-code-inline">Implementation Plan</code> Artifact にコメントして承認。</p>
              <router-link to="/agy/prompts/plan-grill-me" class="dual-link">
                <span>AGY テンプレートを開く</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
          </div>
        </article>

        <article class="task-card surface-card">
          <h3>例2：設計書やPR差分を厳しく敵対レビューする</h3>
          <div class="dual-cols">
            <div class="dual-col dual-claude">
              <span class="dual-tag">Claude Code</span>
              <p>XML で対象と報告基準を分離し、別セッション／Fresh-Eyes Subagent で Recall 低下を防ぎつつ監査。</p>
              <router-link to="/claude/prompts/code-adversarial-review" class="dual-link">
                <span>Claude 敵対レビューを開く</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
            <div class="dual-col dual-agy">
              <span class="dual-tag">Antigravity (AGY)</span>
              <p><code class="ap-code-inline">/diff</code>＋編集禁止制約＋機械テスト実行を末尾の Verification に置き、証拠付きで Critic 監査。</p>
              <router-link to="/agy/prompts/pr-adversarial-review" class="dual-link">
                <span>AGY 敵対レビューを開く</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
          </div>
        </article>

        <article class="task-card surface-card">
          <h3>例3：プロジェクト規約と反復手順を資産化する</h3>
          <div class="dual-cols">
            <div class="dual-col dual-claude">
              <span class="dual-tag">Claude Code</span>
              <p><code class="ap-code-inline">/init</code> で生成した <code class="ap-code-inline">CLAUDE.md</code> を200行未満に絞り、例外ゼロ規約は Hooks / Deny へ。</p>
              <router-link to="/claude/prompts/claude-md-setup" class="dual-link">
                <span>CLAUDE.md テンプレートへ</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
            <div class="dual-col dual-agy">
              <span class="dual-tag">Antigravity (AGY)</span>
              <p><code class="ap-code-inline">AGENTS.md</code>＋4種 trigger 付き <code class="ap-code-inline">.agents/rules/</code>＋<code class="ap-code-inline">/learn</code> でセッション知見を還流。</p>
              <router-link to="/agy/prompts/agy-rules-setup" class="dual-link">
                <span>AGENTS.md / Rules テンプレートへ</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 3. Docs Watch Strategy -->
    <section class="guide-section">
      <h2>3. 変化の速い公式ドキュメントに追随する監視設計（Docs Watch）</h2>
      <div class="watch-card surface-card">
        <div class="watch-icon"><Radar :size="20" /></div>
        <div class="watch-body">
          <p>
            本アプリはすべての手順・チートシート・テンプレートに
            <code class="ap-code-inline">OfficialCitation（url / section / claim / verifiedAt）</code>
            を型レベルで必須化しています。リポジトリ同梱の
            <code class="ap-code-inline">scripts/docs-watch.mjs</code>
            と週次 GitHub Actions により、参照中の公式URLのリンク切れや見出し変更を検知し、影響を受けるアプリ内IDを逆引きして更新Issueを起票できる構成です。
          </p>
        </div>
      </div>
    </section>

    <!-- 4. Full Verified Official References -->
    <section class="guide-section">
      <h2>4. 参照している公式一次ドキュメント一覧</h2>
      <div class="refs-grid">
        <div class="ref-box surface-card">
          <h3>Claude / Anthropic 公式ドキュメント（{{ claudeCitations.length }}件）</h3>
          <ul class="ref-list">
            <li v-for="c in claudeCitations" :key="c.url">
              <a :href="c.url" target="_blank" rel="noopener noreferrer" class="cite-link">
                <span>{{ c.title }}</span>
                <ExternalLink :size="12" />
              </a>
              <span class="ref-url">{{ c.url }}</span>
            </li>
          </ul>
        </div>

        <div class="ref-box surface-card">
          <h3>Google Antigravity (AGY) 公式ドキュメント（{{ agyCitations.length }}件）</h3>
          <ul class="ref-list">
            <li v-for="c in agyCitations" :key="c.url">
              <a :href="c.url" target="_blank" rel="noopener noreferrer" class="cite-link">
                <span>{{ c.title }}</span>
                <ExternalLink :size="12" />
              </a>
              <span class="ref-url">{{ c.url }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.compare-page {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.page-header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.page-title {
  font-size: clamp(1.45rem, 2.6vw, 1.95rem);
}

.page-intro {
  max-width: 860px;
  font-size: 0.94rem;
  color: var(--text-secondary);
}

.guide-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.guide-section h2 {
  font-size: 1.18rem;
}

.col-dim {
  font-weight: 700;
  min-width: 170px;
  color: var(--text-primary);
}

.col-links {
  min-width: 180px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.cite-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--accent-text);
}

.cite-link:hover {
  text-decoration: underline;
}

.task-compare-grid {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.task-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-card h3 {
  font-size: 1rem;
}

.dual-cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.dual-col {
  padding: 14px;
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.86rem;
  color: var(--text-secondary);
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
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-primary);
}

.dual-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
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

.watch-card {
  padding: 18px 20px;
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.watch-icon {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  background: var(--info-soft);
  color: var(--info);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.watch-body {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.7;
}

.refs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.ref-box {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ref-box h3 {
  font-size: 0.96rem;
}

.ref-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ref-list li {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--border-subtle);
}

.ref-list li:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.ref-url {
  font-family: var(--font-mono);
  font-size: 0.71rem;
  color: var(--text-muted);
  word-break: break-all;
}

@media (max-width: 768px) {
  .dual-cols,
  .refs-grid {
    grid-template-columns: 1fr;
  }
}
</style>
