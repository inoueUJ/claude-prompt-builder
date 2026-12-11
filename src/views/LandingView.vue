<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ArrowRight,
  FileCode2,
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

const agentData: Record<
  PlatformId,
  {
    name: string
    tagline: string
    zeroToOneHint: string
    oneToNHint: string
    cheatsheetHint: string
    promptHint: string
    promptCount: number
  }
> = {
  claude: {
    name: 'Claude / Claude Code',
    tagline: 'CLAUDE.md・Skills・Hooks と構造化プロンプト',
    zeroToOneHint: 'SPEC.md → /init → CLAUDE.md → /plan',
    oneToNHint: 'Subagent調査 → /doctor prompt-audit → 再現テスト',
    cheatsheetHint: '/init · /plan · /diff · .claude/ 配置図',
    promptHint: '敵対レビュー・設計書監査・Long Context 等',
    promptCount: getTemplatesByPlatform('claude').length,
  },
  agy: {
    name: 'Antigravity (AGY)',
    tagline: 'Agent-first・Artifacts・/browser 検証・/learn',
    zeroToOneHint: 'AGENTS.md → /plan /grill-me → /browser → /learn',
    oneToNHint: '読み取り調査 → 規模別選択（/plan・/goal・/boost等）→ /diff',
    cheatsheetHint: '/plan · /grill-me · /browser · .agents/ 配置図',
    promptHint: '王道4要素・UI実ブラウザ検証・Plan敵対レビュー 等',
    promptCount: getTemplatesByPlatform('agy').length,
  },
}

const activeAgent = computed(() => agentData[selectedPlatform.value])
</script>

<template>
  <div class="landing-page page-shell" :data-platform="selectedPlatform">
    <!-- Crisp, Tight Hero -->
    <section class="hero">
      <div class="trust-line">
        <ShieldCheck :size="14" />
        <span>公式ドキュメント {{ uniqueDocCount }}ページ根拠付き · 確認済 {{ VERIFIED_DATE }}</span>
      </div>
      <h1 class="hero-title">使うエージェントと状況を選ぶだけ。</h1>
      <p class="hero-sub">
        0→1 の立ち上げと 1→N の既存育成で変わるコマンド・<code class="ap-code-inline">.md</code>手順・実践プロンプトを最短案内。
      </p>
    </section>

    <!-- Single-Viewport 2-Step Guided Launcher (Zero False-Affordance Pills) -->
    <section class="launcher surface-card" aria-label="2ステップ選択">
      <!-- Step 1 -->
      <div class="step-section">
        <div class="step-header">
          <span class="step-num">1</span>
          <h2 class="step-label">エージェントを選ぶ</h2>
        </div>

        <div class="agent-grid" role="radiogroup" aria-label="エージェント選択">
          <button
            id="landing-select-claude"
            type="button"
            role="radio"
            :aria-checked="selectedPlatform === 'claude'"
            :class="['agent-btn', { 'agent-btn-claude-active': selectedPlatform === 'claude' }]"
            @click="selectedPlatform = 'claude'"
          >
            <span class="agent-dot dot-claude" aria-hidden="true" />
            <span class="agent-btn-body">
              <span class="agent-btn-title">Claude / Claude Code</span>
              <span class="agent-btn-sub">{{ agentData.claude.tagline }}</span>
            </span>
          </button>

          <button
            id="landing-select-agy"
            type="button"
            role="radio"
            :aria-checked="selectedPlatform === 'agy'"
            :class="['agent-btn', { 'agent-btn-agy-active': selectedPlatform === 'agy' }]"
            @click="selectedPlatform = 'agy'"
          >
            <span class="agent-dot dot-agy" aria-hidden="true" />
            <span class="agent-btn-body">
              <span class="agent-btn-title">Antigravity (AGY)</span>
              <span class="agent-btn-sub">{{ agentData.agy.tagline }}</span>
            </span>
          </button>
        </div>
      </div>

      <div class="launcher-divider" />

      <!-- Step 2 -->
      <div class="step-section">
        <div class="step-header">
          <span class="step-num">2</span>
          <h2 class="step-label">
            <span class="agent-accent">{{ activeAgent.name }}</span> でやりたいことを選ぶ
          </h2>
        </div>

        <div class="dest-grid">
          <router-link
            id="landing-go-0to1"
            :to="`/${selectedPlatform}/playbook?phase=zero-to-one`"
            class="dest-card dest-card-primary"
          >
            <div class="dest-head">
              <span class="dest-icon dest-icon-accent"><Rocket :size="16" /></span>
              <h3 class="dest-title">0 → 1 新規立ち上げ</h3>
              <ArrowRight :size="15" class="dest-arrow" />
            </div>
            <p class="dest-desc">新規プロジェクト開始時の環境整備と設計順。</p>
            <p class="dest-preview">{{ activeAgent.zeroToOneHint }}</p>
          </router-link>

          <router-link
            id="landing-go-1toN"
            :to="`/${selectedPlatform}/playbook?phase=one-to-n`"
            class="dest-card"
          >
            <div class="dest-head">
              <span class="dest-icon"><Sprout :size="16" /></span>
              <h3 class="dest-title">1 → N 既存プロジェクト育成</h3>
              <ArrowRight :size="15" class="dest-arrow" />
            </div>
            <p class="dest-desc">既存コード把握・ルール棚卸し・安全な改修順。</p>
            <p class="dest-preview">{{ activeAgent.oneToNHint }}</p>
          </router-link>

          <router-link
            id="landing-go-cheatsheet"
            :to="`/${selectedPlatform}/cheatsheet`"
            class="dest-card"
          >
            <div class="dest-head">
              <span class="dest-icon"><Terminal :size="16" /></span>
              <h3 class="dest-title">コマンド＆.md 早見表</h3>
              <ArrowRight :size="15" class="dest-arrow" />
            </div>
            <p class="dest-desc">コマンド個別コピー・フォルダ配置図・廃止注意。</p>
            <p class="dest-preview">{{ activeAgent.cheatsheetHint }}</p>
          </router-link>

          <router-link
            id="landing-go-prompts"
            :to="`/${selectedPlatform}/prompts`"
            class="dest-card"
          >
            <div class="dest-head">
              <span class="dest-icon"><FileCode2 :size="16" /></span>
              <h3 class="dest-title">実践プロンプト集（{{ activeAgent.promptCount }}種）</h3>
              <ArrowRight :size="15" class="dest-arrow" />
            </div>
            <p class="dest-desc">即コピー＆カスタマイズ対応の厳選テンプレート。</p>
            <p class="dest-preview">{{ activeAgent.promptHint }}</p>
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
  gap: 18px;
  max-width: 1040px;
  padding-top: 22px;
  padding-bottom: 40px;
}

.hero {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.trust-line {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--success);
}

.hero-title {
  font-size: clamp(1.45rem, 2.8vw, 2rem);
  line-height: 1.24;
  letter-spacing: -0.025em;
}

.hero-sub {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.launcher {
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.step-section {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.step-header {
  display: flex;
  align-items: center;
  gap: 9px;
}

.step-num {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--text-inverse);
  font-family: var(--font-mono);
  font-size: 0.76rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color var(--ease-normal);
}

.step-label {
  font-size: 0.98rem;
}

.agent-accent {
  color: var(--accent-text);
}

.agent-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.agent-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 16px;
  border-radius: var(--radius-md);
  border: 2px solid var(--border-subtle);
  background: var(--bg-page);
  text-align: left;
  cursor: pointer;
  transition:
    border-color var(--ease-fast),
    background-color var(--ease-fast);
}

.agent-btn:hover {
  border-color: var(--border-strong);
  background: var(--bg-surface);
}

.agent-btn-claude-active {
  border-color: var(--claude-accent);
  background: var(--claude-soft);
}

.agent-btn-claude-active:hover {
  border-color: var(--claude-accent);
  background: var(--claude-soft);
}

.agent-btn-agy-active {
  border-color: var(--agy-accent);
  background: var(--agy-soft);
}

.agent-btn-agy-active:hover {
  border-color: var(--agy-accent);
  background: var(--agy-soft);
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

.agent-btn-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.agent-btn-title {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-primary);
}

.agent-btn-sub {
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.launcher-divider {
  height: 1px;
  background: var(--border-subtle);
}

.dest-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.dest-card {
  padding: 15px 17px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  display: flex;
  flex-direction: column;
  gap: 7px;
  transition:
    border-color var(--ease-fast),
    box-shadow var(--ease-fast);
}

.dest-card:hover {
  border-color: var(--accent);
  box-shadow: var(--shadow-md);
}

.dest-card-primary {
  background: linear-gradient(180deg, var(--accent-soft) 0%, var(--bg-surface) 64%);
  border-color: var(--accent-border);
}

.dest-head {
  display: flex;
  align-items: center;
  gap: 9px;
}

.dest-icon {
  width: 30px;
  height: 30px;
  border-radius: 7px;
  background: var(--bg-subtle);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.dest-icon-accent {
  background: var(--accent);
  color: var(--text-inverse);
}

.dest-title {
  font-size: 0.96rem;
  flex: 1;
}

.dest-arrow {
  color: var(--accent-text);
  flex-shrink: 0;
}

.dest-desc {
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.dest-preview {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--text-muted);
  padding-top: 6px;
  border-top: 1px dashed var(--border-subtle);
}

@media (max-width: 768px) {
  .landing-page {
    padding-top: 14px;
    gap: 12px;
  }

  .hero-title {
    font-size: 1.32rem;
  }

  .hero-sub {
    font-size: 0.83rem;
  }

  .launcher {
    padding: 14px;
    gap: 14px;
  }

  .agent-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .agent-btn {
    padding: 10px 11px;
    gap: 8px;
  }

  .agent-btn-title {
    font-size: 0.84rem;
  }

  .agent-btn-sub {
    display: none;
  }

  .dest-grid {
    grid-template-columns: 1fr;
    gap: 9px;
  }

  .dest-card {
    padding: 13px 14px;
    gap: 5px;
  }
}
</style>
