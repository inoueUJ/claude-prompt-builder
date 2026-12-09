<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ArrowRight,
  FileCode2,
  GitCompareArrows,
  Rocket,
  ShieldCheck,
  Sprout,
  Terminal,
} from 'lucide-vue-next'
import { VERIFIED_DATE } from '@/data/platforms'
import { collectAllCitations, getTemplatesByPlatform } from '@/data/registry'
import type { PlatformId } from '@/types/prompt'

const selectedPlatform = ref<PlatformId>('claude')

const uniqueDocCount = new Set(collectAllCitations().map((c) => c.citation.url)).size

const agentPreviews: Record<
  PlatformId,
  {
    name: string
    subtitle: string
    zeroToOneFlow: string[]
    oneToNFlow: string[]
    cheatsheetPreview: string[]
    promptPreview: string[]
    promptCount: number
  }
> = {
  claude: {
    name: 'Claude / Claude Code',
    subtitle: '構造化プロンプト ＋ CLAUDE.md・Skills・Hooks による精密制御',
    zeroToOneFlow: ['SPEC.md 壁打ち', '/init', 'CLAUDE.md 200行未満', '/plan 実装', '敵対レビュー'],
    oneToNFlow: ['Subagent 調査', '/doctor prompt-audit', '失敗テスト先行', '/code-review', '/clear'],
    cheatsheetPreview: ['/init', '/context all', '/plan', '/simplify', 'CLAUDE.md', '.claude/rules/'],
    promptPreview: ['設計書の敵対レビュー', 'コード敵対レビュー', 'SPEC.md壁打ち', 'Long Context分析'],
    promptCount: getTemplatesByPlatform('claude').length,
  },
  agy: {
    name: 'Antigravity (AGY)',
    subtitle: 'Agent-first 開発 ＋ Artifacts・/browser実測検証・/learn資産化',
    zeroToOneFlow: ['Project & 権限', 'AGENTS.md', '/plan /grill-me', '4要素 + /browser', '/learn'],
    oneToNFlow: ['読み取り調査', 'Rules/Skills整備', '/boost・/goal・/swarm', '/diff 敵対レビュー', '/learn'],
    cheatsheetPreview: ['/plan /grill-me', '/browser', '/boost', '/swarm', 'AGENTS.md', '.agents/skills/'],
    promptPreview: ['王道4要素実装', 'UI＋/browser検証', 'Plan敵対レビュー', '/swarm 並列開発'],
    promptCount: getTemplatesByPlatform('agy').length,
  },
}

const activePreview = computed(() => agentPreviews[selectedPlatform.value])
</script>

<template>
  <div class="landing-page page-shell" :data-platform="selectedPlatform">
    <!-- Compact Editorial Hero -->
    <section class="hero">
      <div class="hero-top">
        <span class="trust-pill">
          <ShieldCheck :size="14" />
          <span>公式ドキュメント {{ uniqueDocCount }}ページ根拠付き · 確認済 {{ VERIFIED_DATE }}</span>
        </span>
      </div>
      <h1 class="hero-title">
        使うエージェントと状況を選ぶだけ。<br />
        迷わず進める公式手順と実践プロンプト。
      </h1>
      <p class="hero-sub">
        「0→1 の立ち上げ」と「1→N の既存改修」で必要なコマンドも
        <code class="ap-code-inline">.md</code>
        ファイルも変わります。2ステップで今やるべきページへ案内します。
      </p>
    </section>

    <!-- Interactive 2-Step Guided Launcher -->
    <section class="launcher surface-card" aria-label="2ステップナビゲーション">
      <!-- Step 1: Select Agent -->
      <div class="step-block">
        <div class="step-label-row">
          <span class="step-circle">1</span>
          <h2 class="step-heading">使うエージェントを選ぶ</h2>
          <router-link to="/compare" class="compare-inline-link">
            <GitCompareArrows :size="14" />
            <span>違いを比較する</span>
          </router-link>
        </div>

        <div class="agent-selector" role="radiogroup" aria-label="エージェント選択">
          <button
            id="landing-select-claude"
            type="button"
            role="radio"
            :aria-checked="selectedPlatform === 'claude'"
            :class="['agent-option', { 'agent-option-claude-active': selectedPlatform === 'claude' }]"
            @click="selectedPlatform = 'claude'"
          >
            <div class="agent-option-head">
              <span class="agent-dot dot-claude" />
              <span class="agent-option-name">Claude / Claude Code</span>
              <span class="agent-badge">Anthropic</span>
            </div>
            <p class="agent-option-desc">{{ agentPreviews.claude.subtitle }}</p>
          </button>

          <button
            id="landing-select-agy"
            type="button"
            role="radio"
            :aria-checked="selectedPlatform === 'agy'"
            :class="['agent-option', { 'agent-option-agy-active': selectedPlatform === 'agy' }]"
            @click="selectedPlatform = 'agy'"
          >
            <div class="agent-option-head">
              <span class="agent-dot dot-agy" />
              <span class="agent-option-name">Antigravity (AGY)</span>
              <span class="agent-badge">Google</span>
            </div>
            <p class="agent-option-desc">{{ agentPreviews.agy.subtitle }}</p>
          </button>
        </div>
      </div>

      <div class="launcher-divider" />

      <!-- Step 2: Select Situation / Destination -->
      <div class="step-block">
        <div class="step-label-row">
          <span class="step-circle">2</span>
          <h2 class="step-heading">
            <span class="selected-agent-text">{{ activePreview.name }}</span>
            で今やりたいことを選ぶ
          </h2>
        </div>

        <div class="dest-grid">
          <!-- 0 -> 1 -->
          <router-link
            id="landing-go-0to1"
            :to="`/${selectedPlatform}/playbook?phase=zero-to-one`"
            class="dest-card dest-card-primary"
          >
            <div class="dest-top">
              <span class="dest-icon dest-icon-accent"><Rocket :size="18" /></span>
              <span class="dest-kicker">まずはここから</span>
            </div>
            <h3 class="dest-title">0 → 1 新規立ち上げ</h3>
            <p class="dest-desc">プロジェクト作成直後に整える環境・コマンド・設計の順番。</p>
            <div class="flow-preview">
              <span v-for="(step, i) in activePreview.zeroToOneFlow" :key="step" class="flow-chip">
                {{ i + 1 }}. {{ step }}
              </span>
            </div>
            <span class="dest-cta">
              <span>手順を見る</span>
              <ArrowRight :size="15" />
            </span>
          </router-link>

          <!-- 1 -> N -->
          <router-link
            id="landing-go-1toN"
            :to="`/${selectedPlatform}/playbook?phase=one-to-n`"
            class="dest-card"
          >
            <div class="dest-top">
              <span class="dest-icon"><Sprout :size="18" /></span>
              <span class="dest-kicker">既存リポジトリ向け</span>
            </div>
            <h3 class="dest-title">1 → N 既存プロジェクト育成</h3>
            <p class="dest-desc">壊さず把握・既存ルール棚卸し・安全な改修とレビュー手順。</p>
            <div class="flow-preview">
              <span v-for="(step, i) in activePreview.oneToNFlow" :key="step" class="flow-chip">
                {{ i + 1 }}. {{ step }}
              </span>
            </div>
            <span class="dest-cta">
              <span>手順を見る</span>
              <ArrowRight :size="15" />
            </span>
          </router-link>

          <!-- Cheatsheet -->
          <router-link
            id="landing-go-cheatsheet"
            :to="`/${selectedPlatform}/cheatsheet`"
            class="dest-card"
          >
            <div class="dest-top">
              <span class="dest-icon"><Terminal :size="18" /></span>
              <span class="dest-kicker">3秒で逆引き</span>
            </div>
            <h3 class="dest-title">コマンド＆.md 早見表</h3>
            <p class="dest-desc">コマンド一覧・設定ファイル配置図・廃止仕様の注意点。</p>
            <div class="flow-preview">
              <span v-for="cmd in activePreview.cheatsheetPreview" :key="cmd" class="flow-chip flow-chip-mono">
                {{ cmd }}
              </span>
            </div>
            <span class="dest-cta">
              <span>早見表を開く</span>
              <ArrowRight :size="15" />
            </span>
          </router-link>

          <!-- Prompts -->
          <router-link
            id="landing-go-prompts"
            :to="`/${selectedPlatform}/prompts`"
            class="dest-card"
          >
            <div class="dest-top">
              <span class="dest-icon"><FileCode2 :size="18" /></span>
              <span class="dest-kicker">{{ activePreview.promptCount }}種収録</span>
            </div>
            <h3 class="dest-title">実践プロンプト集＆ビルダー</h3>
            <p class="dest-desc">敵対レビュー・設計書監査・実装テンプレートを即コピー＆編集。</p>
            <div class="flow-preview">
              <span v-for="p in activePreview.promptPreview" :key="p" class="flow-chip">
                {{ p }}
              </span>
            </div>
            <span class="dest-cta">
              <span>プロンプトを選ぶ</span>
              <ArrowRight :size="15" />
            </span>
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.landing-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 1120px;
}

.hero {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 760px;
}

.trust-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--success);
}

.hero-title {
  font-size: clamp(1.55rem, 3vw, 2.2rem);
  line-height: 1.28;
  letter-spacing: -0.025em;
}

.hero-sub {
  font-size: 0.94rem;
  color: var(--text-secondary);
  line-height: 1.7;
}

.launcher {
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.step-block {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.step-label-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.step-circle {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--text-inverse);
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color var(--ease-normal);
}

.step-heading {
  font-size: 1.05rem;
}

.selected-agent-text {
  color: var(--accent-text);
}

.compare-inline-link {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-subtle);
}

.compare-inline-link:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.agent-selector {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.agent-option {
  text-align: left;
  padding: 16px 18px;
  border-radius: var(--radius-md);
  border: 2px solid var(--border-subtle);
  background: var(--bg-page);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: all var(--ease-fast);
}

.agent-option:hover {
  border-color: var(--border-strong);
  background: var(--bg-surface);
}

.agent-option-claude-active {
  border-color: var(--claude-accent);
  background: var(--claude-soft);
}

.agent-option-claude-active:hover {
  border-color: var(--claude-accent);
  background: var(--claude-soft);
}

.agent-option-agy-active {
  border-color: var(--agy-accent);
  background: var(--agy-soft);
}

.agent-option-agy-active:hover {
  border-color: var(--agy-accent);
  background: var(--agy-soft);
}

.agent-option-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.agent-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot-claude {
  background: var(--claude-accent);
}

.dot-agy {
  background: var(--agy-accent);
}

.agent-option-name {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-primary);
}

.agent-badge {
  margin-left: auto;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background: var(--bg-surface);
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
}

.agent-option-desc {
  font-size: 0.83rem;
  color: var(--text-secondary);
}

.launcher-divider {
  height: 1px;
  background: var(--border-subtle);
}

.dest-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.dest-card {
  padding: 18px 20px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition:
    border-color var(--ease-fast),
    box-shadow var(--ease-fast),
    background-color var(--ease-fast);
}

.dest-card:hover {
  border-color: var(--accent);
  box-shadow: var(--shadow-md);
}

.dest-card-primary {
  background: linear-gradient(180deg, var(--accent-soft) 0%, var(--bg-surface) 58%);
  border-color: var(--accent-border);
}

.dest-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.dest-icon {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: var(--bg-subtle);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.dest-icon-accent {
  background: var(--accent);
  color: var(--text-inverse);
}

.dest-kicker {
  font-size: 0.73rem;
  font-weight: 700;
  color: var(--accent-text);
}

.dest-title {
  font-size: 1.05rem;
}

.dest-desc {
  font-size: 0.84rem;
  color: var(--text-secondary);
}

.flow-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 2px;
}

.flow-chip {
  font-size: 0.73rem;
  font-weight: 500;
  padding: 3px 8px;
  border-radius: var(--radius-xs);
  background: var(--bg-subtle);
  color: var(--text-secondary);
}

.flow-chip-mono {
  font-family: var(--font-mono);
}

.dest-cta {
  margin-top: auto;
  padding-top: 6px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--accent-text);
}

@media (max-width: 768px) {
  .launcher {
    padding: 16px;
  }

  .agent-selector,
  .dest-grid {
    grid-template-columns: 1fr;
  }
}
</style>
