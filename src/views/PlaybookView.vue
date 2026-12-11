<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  FileCode2,
  FolderGit2,
  Rocket,
  Route,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
  Terminal,
} from 'lucide-vue-next'
import CitationList from '@/components/common/CitationList.vue'
import CopyButton from '@/components/common/CopyButton.vue'
import QuickPromptModal from '@/components/prompts/QuickPromptModal.vue'
import { PLATFORMS } from '@/data/platforms'
import {
  getPlaybookByPlatform,
  getTemplateById,
  isValidPlatform,
} from '@/data/registry'
import { renderQuickPrompt } from '@/renderers'
import type {
  PlaybookCommandMode,
  PlaybookPhase,
  PlaybookStep,
  PlaybookStepCadence,
} from '@/types/playbook'
import type { PlatformId, PromptTemplate } from '@/types/prompt'

const route = useRoute()
const router = useRouter()

const platform = computed<PlatformId>(() => {
  const p = route.params.platform
  return isValidPlatform(p) ? p : 'claude'
})

const platformMeta = computed(() => PLATFORMS[platform.value])
const playbook = computed(() => getPlaybookByPlatform(platform.value))

const activePhase = ref<PlaybookPhase>('zero-to-one')
const activeStepOrder = ref<number>(1)
const showRationale = ref(false)
const previewTemplate = ref<PromptTemplate | null>(null)

watch(
  () => [route.params.platform, route.query.phase, route.query.step],
  ([, qPhase, qStep]) => {
    if (qPhase === 'zero-to-one' || qPhase === 'one-to-n') {
      activePhase.value = qPhase
    }
    const parsedStep = Number(qStep)
    if (Number.isInteger(parsedStep) && parsedStep >= 1 && parsedStep <= 5) {
      activeStepOrder.value = parsedStep
    } else {
      activeStepOrder.value = 1
    }
    showRationale.value = false
  },
  { immediate: true },
)

const phaseSteps = computed(() =>
  playbook.value.steps
    .filter((s) => s.phase === activePhase.value)
    .sort((a, b) => a.order - b.order),
)

const activeStep = computed<PlaybookStep | undefined>(
  () => phaseSteps.value.find((s) => s.order === activeStepOrder.value) ?? phaseSteps.value[0],
)

const phaseSummary = computed(() =>
  activePhase.value === 'zero-to-one'
    ? playbook.value.zeroToOneSummary
    : playbook.value.oneToNSummary,
)

const phaseFlowNote = computed(() =>
  activePhase.value === 'zero-to-one'
    ? playbook.value.zeroToOneFlowNote
    : playbook.value.oneToNFlowNote,
)

const cadenceLabels: Record<PlaybookStepCadence, string> = {
  once: '初回',
  periodic: '初回・定期',
  'every-task': '毎タスク',
}

const commandModeTitles: Record<PlaybookCommandMode, string> = {
  sequence: '実行するコマンド',
  'pick-one': '使い分けコマンド（1つ選択）',
  conditional: '状況別コマンド',
  single: 'このステップのコマンド',
}

const getCommandHeadTitle = (step: PlaybookStep): string =>
  commandModeTitles[step.commandMode ?? 'conditional']

const getCommandHeadGuide = (step: PlaybookStep): string => {
  if (step.commandGuide) return step.commandGuide
  if (step.commandMode === 'sequence') return '番号順に実行（任意項目は該当時のみ）'
  if (step.commandMode === 'pick-one') return '状況に合う1つだけ選択（全部実行不要）'
  if (step.commandMode === 'single') return '該当するタイミングだけ実行'
  return '当てはまる時だけ実行（全部必須ではありません）'
}

const selectPhase = (phase: PlaybookPhase) => {
  activePhase.value = phase
  activeStepOrder.value = 1
  showRationale.value = false
  router.replace({ query: { phase, step: '1' } })
}

const selectStep = (order: number) => {
  activeStepOrder.value = order
  showRationale.value = false
  router.replace({ query: { phase: activePhase.value, step: String(order) } })
}

const getStepPrompts = (step: PlaybookStep): {
  primary: PromptTemplate | null
  secondary: PromptTemplate[]
} => {
  const resolved = step.relatedPromptIds
    .map((id) => getTemplateById(platform.value, id))
    .filter((t): t is PromptTemplate => Boolean(t))

  if (resolved.length === 0) return { primary: null, secondary: [] }

  const primary =
    (step.primaryPromptId ? resolved.find((t) => t.id === step.primaryPromptId) : undefined) ??
    resolved[0]
  const secondary = resolved.filter((t) => t.id !== primary.id)
  return { primary, secondary }
}

const activeStepPrompts = computed(() =>
  activeStep.value ? getStepPrompts(activeStep.value) : { primary: null, secondary: [] },
)

const getQuickText = (tpl: PromptTemplate): string =>
  renderQuickPrompt(tpl, { prefixCommandEnabled: true })

const makeBuilderQuery = (step: PlaybookStep): Record<string, string> => ({
  from: 'playbook',
  phase: step.phase,
  step: String(step.order),
})

const makeBuilderTo = (tpl: PromptTemplate, step: PlaybookStep) => ({
  path: `/${platform.value}/prompts/${tpl.id}`,
  query: makeBuilderQuery(step),
})

const goPrev = () => {
  if (activeStepOrder.value > 1) selectStep(activeStepOrder.value - 1)
}

const goNext = () => {
  if (activeStepOrder.value < phaseSteps.value.length) selectStep(activeStepOrder.value + 1)
}
</script>

<template>
  <div class="playbook-page page-shell">
    <!-- Compact Top Bar + Phase Switch -->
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
            <span>0 → 1 新規</span>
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
            <span>1 → N 既存</span>
          </button>
        </div>
      </div>

      <p class="phase-lead">{{ phaseSummary }}</p>
    </header>

    <!-- Desktop Master-Detail Layout (focuses on 1 step at a time) -->
    <div v-if="activeStep" class="master-detail">
      <!-- Left Rail: Full Unclipped 5-Step Sequence with Cadence & Flow Guide -->
      <nav class="step-rail surface-card" aria-label="ステップ一覧">
        <div class="rail-flow-guide">
          <Route :size="13" class="rail-flow-icon" />
          <span>{{ phaseFlowNote }}</span>
        </div>

        <button
          v-for="step in phaseSteps"
          :id="`playbook-step-btn-${step.order}`"
          :key="step.id"
          type="button"
          :aria-current="step.order === activeStep.order ? 'step' : undefined"
          :class="['rail-item', { 'rail-item-active': step.order === activeStep.order }]"
          @click="selectStep(step.order)"
        >
          <span class="rail-num">{{ step.order }}</span>
          <span class="rail-text">
            <span class="rail-title">{{ step.title }}</span>
            <span class="rail-meta">
              <span :class="['cadence-pill', `cadence-${step.cadence}`]">
                {{ cadenceLabels[step.cadence] }}
              </span>
              <span v-if="step.commands?.length" class="rail-cmd">
                {{ step.commands[0].command }}
                <template v-if="step.commands.length > 1"> 他{{ step.commands.length - 1 }}</template>
              </span>
            </span>
          </span>
        </button>
      </nav>

      <!-- Right Canvas: Active Step Detail -->
      <article class="detail-canvas surface-card" aria-live="polite">
        <div class="detail-head">
          <div class="step-badge-row">
            <span class="step-badge">STEP {{ activeStep.order }} / {{ phaseSteps.length }}</span>
            <span :class="['cadence-pill', `cadence-${activeStep.cadence}`]">
              {{ cadenceLabels[activeStep.cadence] }}
            </span>
          </div>
          <h2 class="detail-title">{{ activeStep.title }}</h2>
          <p class="detail-summary">{{ activeStep.summary }}</p>
        </div>

        <!-- Structured Commands with Explicit Order / Condition / Optionality -->
        <div v-if="activeStep.commands?.length" class="terminal-box">
          <div class="terminal-head">
            <span class="terminal-head-title">
              <Terminal :size="13" />
              <span>{{ getCommandHeadTitle(activeStep) }}</span>
            </span>
            <span class="terminal-guide">{{ getCommandHeadGuide(activeStep) }}</span>
          </div>

          <div v-for="item in activeStep.commands" :key="item.command" class="terminal-row">
            <div class="terminal-row-main">
              <span :class="['cmd-role-badge', `cmd-role-${item.role}`]">{{ item.badge }}</span>
              <code class="terminal-cmd">{{ item.command }}</code>
              <span class="terminal-when">{{ item.when }}</span>
            </div>
            <CopyButton
              :text="item.command"
              label="コピー"
              copied-label="済"
              variant="ghost"
              size="sm"
              class="terminal-copy"
            />
          </div>
        </div>

        <div v-if="activeStep.artifacts?.length" class="artifact-row">
          <span class="inline-meta-label">
            <FolderGit2 :size="13" />
            <span>作成・更新:</span>
          </span>
          <span v-for="art in activeStep.artifacts" :key="art" class="ap-badge ap-badge-mono">
            {{ art }}
          </span>
        </div>

        <!-- Checklist -->
        <ul class="checklist">
          <li v-for="item in activeStep.checklist" :key="item">
            <CheckCircle2 :size="15" class="check-icon" />
            <span>{{ item }}</span>
          </li>
        </ul>

        <!-- Step Quick-Run Prompt (Zero-Navigation 1-Click Copy + Optional Separate Builder) -->
        <div v-if="activeStepPrompts.primary" class="quick-run-box">
          <div class="qr-head">
            <div class="qr-title-wrap">
              <FileCode2 :size="14" class="qr-icon" />
              <span class="qr-title">{{ activeStepPrompts.primary.shortTitle }}</span>
              <span v-if="activeStepPrompts.primary.quickPromptNote" class="qr-note">
                {{ activeStepPrompts.primary.quickPromptNote }}
              </span>
            </div>
            <button
              id="playbook-preview-prompt"
              type="button"
              class="qr-expand-btn"
              @click="previewTemplate = activeStepPrompts.primary"
            >
              <Eye :size="13" />
              <span>全文を見る</span>
            </button>
          </div>

          <p v-if="activeStep.promptRelationNote" class="qr-relation">
            {{ activeStep.promptRelationNote }}
          </p>

          <p class="qr-snippet">{{ getQuickText(activeStepPrompts.primary) }}</p>

          <div class="qr-actions">
            <CopyButton
              :text="getQuickText(activeStepPrompts.primary)"
              label="即コピー（編集不要）"
              copied-label="コピー完了！"
              variant="primary"
              size="sm"
            />
            <router-link
              id="playbook-customize-prompt"
              :to="makeBuilderTo(activeStepPrompts.primary, activeStep)"
              class="ap-btn ap-btn-secondary ap-btn-sm"
            >
              <SlidersHorizontal :size="13" />
              <span>カスタマイズ</span>
            </router-link>
          </div>
        </div>

        <div v-if="activeStepPrompts.secondary.length" class="secondary-links-row">
          <span class="secondary-label">状況別の別テンプレ（必要な時だけ）:</span>
          <button
            v-for="tpl in activeStepPrompts.secondary"
            :key="tpl.id"
            type="button"
            class="secondary-link-btn"
            :title="tpl.quickPromptNote ?? tpl.summary"
            @click="previewTemplate = tpl"
          >
            <span>{{ tpl.shortTitle }}</span>
            <span v-if="tpl.quickPromptNote" class="secondary-hint">· {{ tpl.quickPromptNote }}</span>
            <ArrowRight :size="12" />
          </button>
        </div>

        <!-- Progressive Disclosure: Rationale, Pitfall, Official Citations -->
        <div class="disclosure-wrap">
          <button
            type="button"
            class="disclosure-trigger"
            :aria-expanded="showRationale"
            @click="showRationale = !showRationale"
          >
            <ShieldCheck :size="15" class="disclosure-icon" />
            <span>狙い・注意点・公式根拠（{{ activeStep.citations.length }}件）を見る</span>
            <ChevronUp v-if="showRationale" :size="15" class="disclosure-chevron" />
            <ChevronDown v-else :size="15" class="disclosure-chevron" />
          </button>

          <div v-if="showRationale" class="disclosure-body">
            <p class="why-text"><strong>なぜこの順か：</strong>{{ activeStep.whyItMatters }}</p>
            <div v-if="activeStep.pitfall" class="pitfall-note">
              <AlertTriangle :size="14" class="pitfall-icon" />
              <span><strong>落とし穴：</strong>{{ activeStep.pitfall }}</span>
            </div>
            <CitationList :citations="activeStep.citations" :default-open="true" />
          </div>
        </div>

        <!-- Step Navigation Footer -->
        <div class="detail-footer">
          <button
            type="button"
            class="ap-btn ap-btn-secondary ap-btn-sm"
            :disabled="activeStep.order <= 1"
            @click="goPrev"
          >
            <ArrowLeft :size="14" />
            <span>前のステップ</span>
          </button>
          <button
            type="button"
            class="ap-btn ap-btn-primary ap-btn-sm"
            :disabled="activeStep.order >= phaseSteps.length"
            @click="goNext"
          >
            <span>次のステップへ</span>
            <ArrowRight :size="14" />
          </button>
        </div>
      </article>
    </div>

    <!-- Mobile Single-Open Accordion (< 960px) -->
    <div class="mobile-accordion" aria-label="ステップアコーディオン">
      <div class="mobile-flow-banner surface-card">
        <Route :size="14" class="rail-flow-icon" />
        <span>{{ phaseFlowNote }}</span>
      </div>

      <article
        v-for="step in phaseSteps"
        :key="`m-${step.id}`"
        :class="['acc-card', 'surface-card', { 'acc-card-open': step.order === activeStepOrder }]"
      >
        <button
          type="button"
          class="acc-trigger"
          :aria-expanded="step.order === activeStepOrder"
          @click="selectStep(step.order)"
        >
          <span :class="['acc-num', { 'acc-num-active': step.order === activeStepOrder }]">
            {{ step.order }}
          </span>
          <span class="acc-head-text">
            <span class="acc-title">{{ step.title }}</span>
            <span class="rail-meta">
              <span :class="['cadence-pill', `cadence-${step.cadence}`]">
                {{ cadenceLabels[step.cadence] }}
              </span>
              <span v-if="step.commands?.length && step.order !== activeStepOrder" class="acc-cmd-preview">
                {{ step.commands[0].command }}
                <template v-if="step.commands.length > 1"> 他{{ step.commands.length - 1 }}</template>
              </span>
            </span>
          </span>
          <ChevronUp v-if="step.order === activeStepOrder" :size="16" class="acc-chevron" />
          <ChevronDown v-else :size="16" class="acc-chevron" />
        </button>

        <div v-if="step.order === activeStepOrder" class="acc-body">
          <p class="detail-summary">{{ step.summary }}</p>

          <div v-if="step.commands?.length" class="terminal-box">
            <div class="terminal-head">
              <span class="terminal-head-title">
                <Terminal :size="13" />
                <span>{{ getCommandHeadTitle(step) }}</span>
              </span>
              <span class="terminal-guide">{{ getCommandHeadGuide(step) }}</span>
            </div>

            <div v-for="item in step.commands" :key="item.command" class="terminal-row">
              <div class="terminal-row-main">
                <span :class="['cmd-role-badge', `cmd-role-${item.role}`]">{{ item.badge }}</span>
                <code class="terminal-cmd">{{ item.command }}</code>
                <span class="terminal-when">{{ item.when }}</span>
              </div>
              <CopyButton
                :text="item.command"
                label="コピー"
                copied-label="済"
                variant="ghost"
                size="sm"
                class="terminal-copy"
              />
            </div>
          </div>

          <ul class="checklist">
            <li v-for="item in step.checklist" :key="item">
              <CheckCircle2 :size="14" class="check-icon" />
              <span>{{ item }}</span>
            </li>
          </ul>

          <div v-if="activeStepPrompts.primary" class="quick-run-box">
            <div class="qr-head">
              <div class="qr-title-wrap">
                <FileCode2 :size="14" class="qr-icon" />
                <span class="qr-title">{{ activeStepPrompts.primary.shortTitle }}</span>
              </div>
              <button
                type="button"
                class="qr-expand-btn"
                @click="previewTemplate = activeStepPrompts.primary"
              >
                <Eye :size="13" />
                <span>全文</span>
              </button>
            </div>
            <p v-if="step.promptRelationNote" class="qr-relation">
              {{ step.promptRelationNote }}
            </p>
            <p class="qr-snippet">{{ getQuickText(activeStepPrompts.primary) }}</p>
            <div class="qr-actions">
              <CopyButton
                :text="getQuickText(activeStepPrompts.primary)"
                label="即コピー"
                copied-label="済"
                variant="primary"
                size="sm"
              />
              <router-link
                :to="makeBuilderTo(activeStepPrompts.primary, step)"
                class="ap-btn ap-btn-secondary ap-btn-sm"
              >
                <SlidersHorizontal :size="13" />
                <span>カスタマイズ</span>
              </router-link>
            </div>
          </div>

          <div v-if="activeStepPrompts.secondary.length" class="secondary-links-row">
            <span class="secondary-label">状況別の別テンプレ:</span>
            <button
              v-for="tpl in activeStepPrompts.secondary"
              :key="`m-sec-${tpl.id}`"
              type="button"
              class="secondary-link-btn"
              @click="previewTemplate = tpl"
            >
              <span>{{ tpl.shortTitle }}</span>
            </button>
          </div>

          <CitationList :citations="step.citations" />
        </div>
      </article>
    </div>

    <QuickPromptModal
      :template="previewTemplate"
      :builder-query="activeStep ? makeBuilderQuery(activeStep) : undefined"
      @close="previewTemplate = null"
    />
  </div>
</template>

<style scoped>
.playbook-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.top-band {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.title-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.platform-kicker {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--accent-text);
  display: block;
}

.page-title {
  font-size: clamp(1.35rem, 2.3vw, 1.7rem);
}

.phase-segment {
  display: inline-flex;
  padding: 3px;
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  gap: 3px;
}

.seg-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: none;
  border-radius: 7px;
  background: transparent;
  font-size: 0.83rem;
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
  font-size: 0.88rem;
  color: var(--text-secondary);
  max-width: 780px;
}

/* Desktop Master-Detail */
.master-detail {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.step-rail {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: sticky;
  top: 72px;
}

.rail-flow-guide {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 7px 10px;
  margin-bottom: 4px;
  border-radius: var(--radius-sm);
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-secondary);
  line-height: 1.45;
}

.rail-flow-icon {
  color: var(--accent-text);
  margin-top: 2px;
  flex-shrink: 0;
}

.rail-item {
  width: 100%;
  border: 1px solid transparent;
  background: transparent;
  border-radius: var(--radius-md);
  padding: 10px 12px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  text-align: left;
  cursor: pointer;
  transition: all var(--ease-fast);
}

.rail-item:hover {
  background: var(--bg-subtle);
}

.rail-item-active {
  background: var(--accent-soft);
  border-color: var(--accent-border);
}

.rail-item-active:hover {
  background: var(--accent-soft);
}

.rail-num {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--bg-muted);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.76rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.rail-item-active .rail-num {
  background: var(--accent);
  color: var(--text-inverse);
}

.rail-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.rail-title {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.38;
}

.rail-item-active .rail-title {
  color: var(--accent-text);
  font-weight: 700;
}

.rail-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.cadence-pill {
  font-size: 0.67rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: var(--radius-full);
  white-space: nowrap;
}

.cadence-once {
  background: var(--bg-subtle);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
}

.cadence-periodic {
  background: var(--info-soft);
  color: var(--info);
  border: 1px solid var(--info-border);
}

.cadence-every-task {
  background: var(--success-soft);
  color: var(--success);
  border: 1px solid var(--success-border);
}

.rail-cmd {
  font-family: var(--font-mono);
  font-size: 0.71rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.detail-canvas {
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 0;
}

.detail-head {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.step-badge-row {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.step-badge {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: var(--radius-full);
  background: var(--accent-soft);
  border: 1px solid var(--accent-border);
  color: var(--accent-text);
}

.detail-title {
  font-size: 1.18rem;
}

.detail-summary {
  font-size: 0.89rem;
  color: var(--text-secondary);
  line-height: 1.65;
}

/* Structured Command Box */
.terminal-box {
  background: var(--bg-code);
  color: var(--text-code);
  border-radius: var(--radius-md);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
  max-width: 100%;
}

.terminal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding-bottom: 4px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.terminal-head-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.74rem;
  font-weight: 700;
  color: #e2e8f0;
}

.terminal-guide {
  font-size: 0.71rem;
  color: #a9b5c7;
  line-height: 1.4;
}

.terminal-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  border-radius: var(--radius-xs);
  background: rgba(255, 255, 255, 0.055);
  min-width: 0;
}

.terminal-row-main {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
  flex: 1;
}

.cmd-role-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: var(--radius-full);
  white-space: nowrap;
  flex-shrink: 0;
}

.cmd-role-required {
  background: rgba(52, 211, 153, 0.18);
  color: #6ee7b7;
  border: 1px solid rgba(52, 211, 153, 0.32);
}

.cmd-role-recommended,
.cmd-role-choice {
  background: rgba(96, 165, 250, 0.18);
  color: #93c5fd;
  border: 1px solid rgba(96, 165, 250, 0.32);
}

.cmd-role-verify {
  background: rgba(45, 212, 191, 0.18);
  color: #5eead4;
  border: 1px solid rgba(45, 212, 191, 0.32);
}

.cmd-role-optional {
  background: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
  border: 1px solid rgba(148, 163, 184, 0.28);
}

.cmd-role-emergency {
  background: rgba(251, 191, 36, 0.18);
  color: #fcd34d;
  border: 1px solid rgba(251, 191, 36, 0.34);
}

.terminal-cmd {
  font-size: 0.81rem;
  font-weight: 700;
  color: #f8fafc;
  word-break: break-word;
  flex-shrink: 0;
}

.terminal-when {
  font-size: 0.75rem;
  color: #b7c3d4;
  line-height: 1.45;
  min-width: 0;
}

.terminal-copy {
  color: #c5cedc;
  flex-shrink: 0;
}

.terminal-copy:hover {
  background: rgba(255, 255, 255, 0.14);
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

.checklist {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 11px 14px;
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
}

.checklist li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.85rem;
  color: var(--text-primary);
}

.check-icon {
  color: var(--success);
  margin-top: 3px;
  flex-shrink: 0;
}

.quick-run-box {
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--accent-soft);
  border: 1px solid var(--accent-border);
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.qr-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.qr-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
}

.qr-icon {
  color: var(--accent-text);
  flex-shrink: 0;
}

.qr-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-primary);
}

.qr-note {
  font-size: 0.71rem;
  font-weight: 600;
  color: var(--accent-text);
  background: var(--bg-surface);
  border: 1px solid var(--accent-border);
  padding: 1px 7px;
  border-radius: var(--radius-full);
}

.qr-relation {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--accent-text);
  line-height: 1.45;
}

.qr-expand-btn {
  border: none;
  background: transparent;
  padding: 3px 6px;
  border-radius: var(--radius-xs);
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--accent-text);
  cursor: pointer;
}

.qr-expand-btn:hover {
  background: var(--bg-surface);
}

.qr-snippet {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--text-secondary);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  white-space: pre-wrap;
}

.qr-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.secondary-links-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 8px;
  font-size: 0.76rem;
}

.secondary-label {
  color: var(--text-muted);
  font-weight: 600;
}

.secondary-link-btn {
  border: 1px solid var(--border-subtle);
  background: var(--bg-page);
  border-radius: var(--radius-full);
  padding: 3px 9px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--accent-text);
  cursor: pointer;
  max-width: 100%;
  transition: border-color var(--ease-fast);
}

.secondary-link-btn:hover {
  border-color: var(--accent-border);
  background: var(--accent-soft);
}

.secondary-hint {
  font-weight: 500;
  color: var(--text-muted);
}

.disclosure-wrap {
  border-top: 1px solid var(--border-subtle);
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.disclosure-trigger {
  width: 100%;
  border: 1px solid var(--border-subtle);
  background: var(--bg-page);
  border-radius: var(--radius-md);
  padding: 9px 12px;
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
}

.disclosure-trigger:hover {
  border-color: var(--border-strong);
  color: var(--text-primary);
}

.disclosure-icon {
  color: var(--success);
  flex-shrink: 0;
}

.disclosure-chevron {
  margin-left: auto;
}

.disclosure-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.why-text {
  font-size: 0.84rem;
  color: var(--text-secondary);
  line-height: 1.65;
}

.pitfall-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 9px 11px;
  border-radius: var(--radius-sm);
  background: var(--warning-soft);
  border: 1px solid var(--warning-border);
  font-size: 0.81rem;
  color: var(--warning);
}

.pitfall-icon {
  margin-top: 2px;
  flex-shrink: 0;
}

.detail-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid var(--border-subtle);
}

.detail-footer button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Mobile Accordion (hidden on Desktop) */
.mobile-accordion {
  display: none;
  flex-direction: column;
  gap: 8px;
}

.mobile-flow-banner {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 9px 12px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
  line-height: 1.45;
}

.acc-card {
  overflow: hidden;
  min-width: 0;
}

.acc-card-open {
  border-color: var(--accent-border);
}

.acc-trigger {
  width: 100%;
  border: none;
  background: transparent;
  padding: 13px 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  cursor: pointer;
}

.acc-num {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--bg-muted);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.acc-num-active {
  background: var(--accent);
  color: var(--text-inverse);
}

.acc-head-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.acc-title {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.35;
}

.acc-cmd-preview {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
}

.acc-chevron {
  color: var(--text-muted);
  flex-shrink: 0;
}

.acc-body {
  padding: 12px 14px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  border-top: 1px solid var(--border-subtle);
  min-width: 0;
}

@media (max-width: 960px) {
  .master-detail {
    display: none;
  }

  .mobile-accordion {
    display: flex;
  }

  .phase-segment {
    width: 100%;
  }

  .seg-btn {
    flex: 1;
    justify-content: center;
  }

  .terminal-row {
    align-items: flex-start;
  }

  .terminal-row-main {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
