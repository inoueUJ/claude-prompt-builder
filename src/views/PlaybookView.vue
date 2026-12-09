<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCode2,
  FolderGit2,
  Rocket,
  Sprout,
  Terminal,
} from 'lucide-vue-next'
import CitationList from '@/components/common/CitationList.vue'
import CopyButton from '@/components/common/CopyButton.vue'
import { PLATFORMS } from '@/data/platforms'
import {
  getPlaybookByPlatform,
  getTemplateById,
  isValidPlatform,
} from '@/data/registry'
import type { PlaybookPhase } from '@/types/playbook'
import type { PlatformId } from '@/types/prompt'

const route = useRoute()
const router = useRouter()

const platform = computed<PlatformId>(() => {
  const p = route.params.platform
  return isValidPlatform(p) ? p : 'claude'
})

const platformMeta = computed(() => PLATFORMS[platform.value])
const playbook = computed(() => getPlaybookByPlatform(platform.value))

const activePhase = ref<PlaybookPhase>('zero-to-one')

watch(
  () => route.query.phase,
  (q) => {
    if (q === 'zero-to-one' || q === 'one-to-n') {
      activePhase.value = q
    }
  },
  { immediate: true },
)

const selectPhase = (phase: PlaybookPhase) => {
  activePhase.value = phase
  router.replace({ query: { ...route.query, phase } })
}

const phaseSteps = computed(() =>
  playbook.value.steps
    .filter((s) => s.phase === activePhase.value)
    .sort((a, b) => a.order - b.order),
)

const phaseSummary = computed(() =>
  activePhase.value === 'zero-to-one'
    ? playbook.value.zeroToOneSummary
    : playbook.value.oneToNSummary,
)

const resolveRelatedPrompts = (ids: string[]) => {
  return ids
    .map((id) => getTemplateById(platform.value, id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
}

const scrollToStep = (id: string) => {
  const el = document.getElementById(`step-${id}`)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="playbook-page page-shell">
    <!-- Compact Top Bar + Phase Switcher -->
    <header class="top-band">
      <div class="title-row">
        <div>
          <span class="platform-kicker">{{ platformMeta.name }}</span>
          <h1 class="page-title">プロジェクト進行ワークフロー</h1>
        </div>

        <div class="phase-segment" role="tablist" aria-label="フェーズ切替">
          <button
            id="playbook-phase-0to1"
            type="button"
            role="tab"
            :aria-selected="activePhase === 'zero-to-one'"
            :class="['seg-btn', { 'seg-btn-active': activePhase === 'zero-to-one' }]"
            @click="selectPhase('zero-to-one')"
          >
            <Rocket :size="15" />
            <span>0 → 1 新規立ち上げ</span>
          </button>
          <button
            id="playbook-phase-1toN"
            type="button"
            role="tab"
            :aria-selected="activePhase === 'one-to-n'"
            :class="['seg-btn', { 'seg-btn-active': activePhase === 'one-to-n' }]"
            @click="selectPhase('one-to-n')"
          >
            <Sprout :size="15" />
            <span>1 → N 既存育成</span>
          </button>
        </div>
      </div>

      <p class="phase-lead">{{ phaseSummary }}</p>

      <!-- Visual 5-Step Journey Stepper -->
      <nav class="stepper-bar surface-card" aria-label="ステップ全体図">
        <button
          v-for="step in phaseSteps"
          :key="`jump-${step.id}`"
          type="button"
          class="stepper-node"
          @click="scrollToStep(step.id)"
        >
          <span class="stepper-num">{{ step.order }}</span>
          <span class="stepper-label">{{ step.title }}</span>
        </button>
      </nav>
    </header>

    <!-- Scannable Two-Column Step Cards -->
    <ol class="steps-list">
      <li
        v-for="step in phaseSteps"
        :id="`step-${step.id}`"
        :key="step.id"
        class="step-card surface-card"
      >
        <div class="step-head">
          <span class="step-badge">STEP {{ step.order }}</span>
          <h2 class="step-title">{{ step.title }}</h2>
        </div>

        <div class="step-body-grid">
          <!-- Left: Concrete Actions (Commands, Files, Prompts) -->
          <div class="step-action-col">
            <p class="step-summary">{{ step.summary }}</p>

            <!-- Terminal Command Block -->
            <div v-if="step.commands?.length" class="terminal-box">
              <div class="terminal-head">
                <Terminal :size="13" />
                <span>実行するコマンド</span>
              </div>
              <div v-for="cmd in step.commands" :key="cmd" class="terminal-row">
                <code class="terminal-cmd">{{ cmd }}</code>
                <CopyButton
                  :text="cmd.split('  #')[0].trim()"
                  label="コピー"
                  copied-label="済"
                  variant="ghost"
                  size="sm"
                  class="terminal-copy"
                />
              </div>
            </div>

            <!-- Target Artifacts -->
            <div v-if="step.artifacts?.length" class="artifact-row">
              <span class="inline-meta-label">
                <FolderGit2 :size="13" />
                <span>作成・更新:</span>
              </span>
              <span v-for="art in step.artifacts" :key="art" class="ap-badge ap-badge-mono">
                {{ art }}
              </span>
            </div>

            <!-- Direct Prompt Buttons -->
            <div v-if="resolveRelatedPrompts(step.relatedPromptIds).length" class="prompt-cta-row">
              <router-link
                v-for="tpl in resolveRelatedPrompts(step.relatedPromptIds)"
                :key="tpl.id"
                :to="`/${platform}/prompts/${tpl.id}`"
                class="ap-btn ap-btn-primary ap-btn-sm"
              >
                <FileCode2 :size="14" />
                <span>{{ tpl.shortTitle }} を使う</span>
                <ArrowRight :size="13" />
              </router-link>
            </div>
          </div>

          <!-- Right: Why + Checklist + Pitfall -->
          <div class="step-guide-col">
            <div class="why-note">
              <span class="why-tag">狙い</span>
              <p>{{ step.whyItMatters }}</p>
            </div>

            <ul class="checklist">
              <li v-for="item in step.checklist" :key="item">
                <CheckCircle2 :size="15" class="check-icon" />
                <span>{{ item }}</span>
              </li>
            </ul>

            <div v-if="step.pitfall" class="pitfall-note">
              <AlertTriangle :size="14" class="pitfall-icon" />
              <span><strong>注意:</strong> {{ step.pitfall }}</span>
            </div>
          </div>
        </div>

        <!-- Compact Verified Citation Bar -->
        <CitationList :citations="step.citations" />
      </li>
    </ol>
  </div>
</template>

<style scoped>
.playbook-page {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.top-band {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.title-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.platform-kicker {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--accent-text);
  display: block;
  margin-bottom: 2px;
}

.page-title {
  font-size: clamp(1.4rem, 2.4vw, 1.8rem);
}

.phase-segment {
  display: inline-flex;
  padding: 4px;
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  gap: 4px;
}

.seg-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 15px;
  border: none;
  border-radius: 7px;
  background: transparent;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--ease-fast);
}

.seg-btn:hover {
  color: var(--text-primary);
  background: var(--bg-subtle);
}

.seg-btn-active {
  background: var(--accent);
  color: var(--text-inverse);
}

.seg-btn-active:hover {
  background: var(--accent-hover);
  color: var(--text-inverse);
}

.phase-lead {
  font-size: 0.9rem;
  color: var(--text-secondary);
  max-width: 820px;
}

/* Visual 5-Step Journey Stepper */
.stepper-bar {
  padding: 10px 12px;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
}

.stepper-node {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background: var(--bg-page);
  text-align: left;
  cursor: pointer;
  transition: all var(--ease-fast);
}

.stepper-node:hover {
  border-color: var(--accent-border);
  background: var(--accent-soft);
}

.stepper-num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--text-inverse);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.stepper-label {
  font-size: 0.77rem;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.steps-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.step-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  scroll-margin-top: 78px;
}

.step-head {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.step-badge {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: var(--radius-full);
  background: var(--accent-soft);
  border: 1px solid var(--accent-border);
  color: var(--accent-text);
}

.step-title {
  font-size: 1.1rem;
}

.step-body-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.95fr);
  gap: 18px;
  align-items: start;
}

.step-action-col,
.step-guide-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.step-summary {
  font-size: 0.9rem;
  color: var(--text-primary);
  line-height: 1.68;
}

.terminal-box {
  background: var(--bg-code);
  color: var(--text-code);
  border-radius: var(--radius-md);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.terminal-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.72rem;
  font-weight: 600;
  color: #9ba5b5;
}

.terminal-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  border-radius: var(--radius-xs);
  background: rgba(255, 255, 255, 0.05);
}

.terminal-cmd {
  font-size: 0.8rem;
  color: #f3f6fb;
  word-break: break-all;
}

.terminal-copy {
  color: #c5cedc;
}

.terminal-copy:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}

.artifact-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.inline-meta-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
}

.prompt-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.step-guide-col {
  padding: 14px 16px;
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
}

.why-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.83rem;
  color: var(--text-secondary);
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-subtle);
}

.why-tag {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: var(--radius-xs);
  background: var(--accent-soft);
  color: var(--accent-text);
  white-space: nowrap;
  margin-top: 2px;
}

.checklist {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.checklist li {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 0.84rem;
  color: var(--text-primary);
}

.check-icon {
  color: var(--success);
  margin-top: 3px;
  flex-shrink: 0;
}

.pitfall-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 9px 11px;
  border-radius: var(--radius-sm);
  background: var(--warning-soft);
  border: 1px solid var(--warning-border);
  font-size: 0.8rem;
  color: var(--warning);
}

.pitfall-icon {
  margin-top: 2px;
  flex-shrink: 0;
}

@media (max-width: 1024px) {
  .stepper-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .step-body-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .stepper-bar {
    grid-template-columns: 1fr;
  }

  .phase-segment {
    width: 100%;
  }

  .seg-btn {
    flex: 1;
    justify-content: center;
    padding: 8px 10px;
    font-size: 0.8rem;
  }

  .step-card {
    padding: 16px;
  }
}
</style>
