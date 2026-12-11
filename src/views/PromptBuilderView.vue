<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FolderOutput,
  GitCompareArrows,
  Lightbulb,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-vue-next'
import CitationList from '@/components/common/CitationList.vue'
import CopyButton from '@/components/common/CopyButton.vue'
import ProvenanceBadge from '@/components/common/ProvenanceBadge.vue'
import QualityChecklistPanel from '@/components/builder/QualityChecklistPanel.vue'
import {
  getCounterpartTemplate,
  getTemplateById,
  isValidPlatform,
} from '@/data/registry'
import { evaluatePrompt } from '@/evaluators'
import { canToggleFormat, renderPrompt, renderQuickPrompt } from '@/renderers'
import { useBuilderStore } from '@/stores/builderStore'
import type { OutputFormat, PlatformId, PromptFieldDef } from '@/types/prompt'

const route = useRoute()
const builderStore = useBuilderStore()

const platform = computed<PlatformId>(() => {
  const p = route.params.platform
  return isValidPlatform(p) ? p : 'claude'
})

const templateId = computed(() => String(route.params.id ?? ''))
const template = computed(() => getTemplateById(platform.value, templateId.value))
const counterpart = computed(() =>
  template.value ? getCounterpartTemplate(template.value) : undefined,
)

const backTarget = computed(() => {
  if (route.query.from === 'playbook') {
    const phase =
      route.query.phase === 'one-to-n' ? 'one-to-n' : 'zero-to-one'
    const step = typeof route.query.step === 'string' ? route.query.step : '1'
    return {
      to: { path: `/${platform.value}/playbook`, query: { phase, step } },
      label: `ワークフロー Step ${step} へ戻る`,
    }
  }
  return {
    to: `/${platform.value}/prompts`,
    label: 'プロンプト集へ',
  }
})

const confirmReset = ref(false)
const activeSectionTab = ref<string>('all')
const showAdvancedFields = ref(false)

watch(
  template,
  (tpl) => {
    confirmReset.value = false
    activeSectionTab.value = 'all'
    showAdvancedFields.value = false
    if (tpl) {
      // Ensure clean empty draft (respecting select defaults) — never force fake demo content!
      builderStore.getDraft(tpl)
    }
  },
  { immediate: true },
)

/**
 * Primary-Input-First split:
 * Surface the fields users actually paste/edit first (input, goal, scope, main commands/content),
 * and tuck optional tuning fields into a collapsible accordion.
 */
const PRIMARY_ROLES = new Set(['input', 'goal', 'scope'])
const PRIMARY_KEYS = new Set([
  'output_target',
  'skill_name',
  'commands',
  'conventions',
  'context',
  'symptom',
  'error_log',
  'target_url',
  'browser_steps',
  'verification',
  'user_query',
  'documents',
  'design_doc',
  'target_diff',
  'spec_or_intent',
  'target_assets',
  'audit_focus',
])

const splitFields = computed<{ primary: PromptFieldDef[]; advanced: PromptFieldDef[] }>(() => {
  if (!template.value) return { primary: [], advanced: [] }
  const all = template.value.fields
  if (all.length <= 4) {
    return { primary: all, advanced: [] }
  }

  const primary: PromptFieldDef[] = []
  const advanced: PromptFieldDef[] = []

  const ordered = [...all].sort((a, b) => {
    const aInput = a.qualityRole === 'input' ? 0 : 1
    const bInput = b.qualityRole === 'input' ? 0 : 1
    return aInput - bInput
  })

  for (const field of ordered) {
    const isPrimary =
      field.required ||
      PRIMARY_KEYS.has(field.key) ||
      (field.qualityRole ? PRIMARY_ROLES.has(field.qualityRole) : false)
    if (isPrimary) {
      primary.push(field)
    } else {
      advanced.push(field)
    }
  }

  if (primary.length === 0) {
    return { primary: all, advanced: [] }
  }
  return { primary, advanced }
})

const currentDraft = computed(() =>
  template.value ? builderStore.getDraft(template.value) : {},
)

const prefixEnabled = computed({
  get: () => (template.value ? builderStore.isCommandPrefixEnabled(template.value) : false),
  set: (val: boolean) => {
    if (template.value) builderStore.setCommandPrefixEnabled(template.value, val)
  },
})

const supportsFormatToggle = computed(() =>
  template.value ? canToggleFormat(template.value) : false,
)

const outputFormat = computed<OutputFormat>({
  get: () => (template.value ? builderStore.getOutputFormat(template.value) : 'markdown'),
  set: (val: OutputFormat) => {
    if (template.value) builderStore.setOutputFormat(template.value, val)
  },
})

const formatRationale = computed(() => {
  const tpl = template.value
  if (!tpl) return ''
  if (tpl.formatPolicy === 'fixed-md') {
    return '設定ファイル仕様（Markdown＋YAML frontmatter）のため Markdown 固定です。'
  }
  if (tpl.formatPolicy === 'xml-recommended') {
    return '複数文書・例示・生設計書の構造衝突を防ぐため XML 推奨です（最新モデルの記法差自体は縮小しています）。'
  }
  return '最新モデルでは MD / XML の基本性能差は小。本文に # 見出し付き資料を貼る場合は XML 切替が安全です。'
})

const hasSubstantiveInput = computed(() => {
  if (!template.value) return false
  return template.value.fields.some((f) => {
    if (f.type === 'select') return false
    return (currentDraft.value[f.key] ?? '').trim().length > 0
  })
})

const renderedOutput = computed(() => {
  if (!template.value || !hasSubstantiveInput.value) return { primary: '' }
  return renderPrompt(template.value, currentDraft.value, {
    prefixCommandEnabled: prefixEnabled.value,
    format: outputFormat.value,
  })
})

const quickFallbackText = computed(() => {
  if (!template.value) return ''
  return renderQuickPrompt(template.value, {
    prefixCommandEnabled: prefixEnabled.value,
    format: outputFormat.value,
  })
})

const activePreviewText = computed(() => {
  const sections = renderedOutput.value.sections
  if (!sections || activeSectionTab.value === 'all') {
    return renderedOutput.value.primary
  }
  return sections.find((s) => s.id === activeSectionTab.value)?.content ?? renderedOutput.value.primary
})

const evaluation = computed(() => {
  if (!template.value) {
    return { score: 0, grade: 'C' as const, summary: '', checks: [] }
  }
  if (!hasSubstantiveInput.value) {
    return {
      score: 0,
      grade: 'C' as const,
      summary:
        '左のフォームに入力するか「記入例を挿入」を押すと、公式基準とハーネスアンチパターン観点で診断します。',
      checks: [],
    }
  }
  return evaluatePrompt(template.value, currentDraft.value, renderedOutput.value)
})

const charCount = computed(() => activePreviewText.value.length)
const lineCount = computed(() =>
  activePreviewText.value ? activePreviewText.value.split('\n').length : 0,
)

const shouldUseTextarea = (field: PromptFieldDef): boolean => {
  if (field.type === 'textarea') return true
  if (field.type === 'text') {
    const val = template.value ? builderStore.getFieldValue(template.value, field.key) : ''
    return val.length > 32
  }
  return false
}

const calcRows = (field: PromptFieldDef): number => {
  const val = template.value ? builderStore.getFieldValue(template.value, field.key) : ''
  const lineBreaks = val ? val.split('\n').length : 1
  const estimatedWrap = Math.ceil(val.length / 46)
  return Math.max(field.type === 'text' ? 2 : (field.rows ?? 3), Math.min(8, Math.max(lineBreaks, estimatedWrap)))
}

const handleFieldInput = (key: string, value: string) => {
  if (!template.value) return
  builderStore.setFieldValue(template.value, key, value)
}

const handleApplyPreset = (presetIndex: number) => {
  if (!template.value) return
  const preset = template.value.presets[presetIndex]
  if (preset) {
    builderStore.applyPreset(template.value, preset)
    confirmReset.value = false
  }
}

const handleReset = () => {
  if (!template.value) return
  if (!confirmReset.value) {
    confirmReset.value = true
    return
  }
  builderStore.resetDraft(template.value)
  confirmReset.value = false
}
</script>

<template>
  <div class="builder-page page-shell">
    <template v-if="template">
      <!-- Compact Unified Context Header -->
      <header class="context-bar surface-card">
        <div class="context-top">
          <router-link id="builder-back-link" :to="backTarget.to" class="back-link">
            <ArrowLeft :size="14" />
            <span>{{ backTarget.label }}</span>
          </router-link>

          <div class="context-right-actions">
            <ProvenanceBadge :provenance="template.provenance" />
            <router-link
              v-if="counterpart"
              :to="`/${counterpart.platform}/prompts/${counterpart.id}`"
              class="ap-btn ap-btn-secondary ap-btn-sm"
            >
              <GitCompareArrows :size="13" />
              <span>{{ counterpart.platform === 'agy' ? 'AGY版と比較' : 'Claude版と比較' }}</span>
            </router-link>
          </div>
        </div>

        <h1 class="builder-title">{{ template.title }}</h1>

        <div class="guidance-row">
          <template v-if="template.claudeGuidance">
            <span class="ap-badge ap-badge-accent">{{ template.claudeGuidance.structureLabel }}</span>
            <span v-if="template.claudeGuidance.recommendedEffort" class="ap-badge ap-badge-mono">
              effort: {{ template.claudeGuidance.recommendedEffort }}
            </span>
          </template>

          <template v-if="template.agyGuidance">
            <span
              v-for="cmd in template.agyGuidance.recommendedCommands ?? []"
              :key="cmd"
              class="ap-badge ap-badge-accent ap-badge-mono"
            >
              {{ cmd }}
            </span>
            <span v-if="template.agyGuidance.recommendedMode" class="ap-badge">
              {{ template.agyGuidance.recommendedMode }}
            </span>
            <label v-if="template.agyGuidance.autoPrefixCommand" class="prefix-toggle">
              <input v-model="prefixEnabled" type="checkbox" />
              <span>先頭に <code class="ap-code-inline">{{ template.agyGuidance.autoPrefixCommand }}</code> を付与</span>
            </label>
          </template>
        </div>
      </header>

      <!-- Two-Pane Builder Studio -->
      <div class="builder-grid">
        <!-- Left Pane: Clean Dynamic Form (No Forced Fake Demo Auto-Fill) -->
        <section class="form-pane surface-card" aria-label="プロンプト入力フォーム">
          <div class="pane-head">
            <h2>1. 必要な項目だけ入力（任意欄は空でOK）</h2>
            <div class="pane-actions">
              <button
                v-for="(preset, idx) in template.presets"
                :id="idx === 0 ? 'insert-example-preset' : `insert-example-preset-${idx}`"
                :key="preset.id"
                type="button"
                class="ap-btn ap-btn-secondary ap-btn-sm"
                @click="handleApplyPreset(idx)"
              >
                <Sparkles :size="13" />
                <span>{{ template.presets.length > 1 ? preset.label : '記入例を挿入' }}</span>
              </button>

              <button
                v-if="!confirmReset"
                type="button"
                class="ap-btn ap-btn-ghost ap-btn-sm"
                @click="handleReset"
              >
                <RotateCcw :size="13" />
                <span>クリア</span>
              </button>
              <div v-else class="inline-confirm">
                <button type="button" class="ap-btn ap-btn-danger-soft ap-btn-sm" @click="handleReset">
                  空にする
                </button>
                <button
                  type="button"
                  class="ap-btn ap-btn-ghost ap-btn-sm"
                  @click="confirmReset = false"
                >
                  取消
                </button>
              </div>
            </div>
          </div>

          <!-- Primary Editable Fields -->
          <div class="field-stack primary-fields">
            <div v-for="field in splitFields.primary" :key="field.key" class="field-item">
              <label :for="`field-${template.id}-${field.key}`" class="field-label">
                <span>{{ field.label }}</span>
                <span v-if="field.required" class="req-mark" aria-label="必須">*</span>
              </label>
              <p v-if="field.helpText" class="field-help">{{ field.helpText }}</p>

              <select
                v-if="field.type === 'select'"
                :id="`field-${template.id}-${field.key}`"
                class="ap-select"
                :value="builderStore.getFieldValue(template, field.key)"
                @change="handleFieldInput(field.key, ($event.target as HTMLSelectElement).value)"
              >
                <option v-for="opt in field.options ?? []" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>

              <textarea
                v-else-if="shouldUseTextarea(field)"
                :id="`field-${template.id}-${field.key}`"
                class="ap-textarea"
                :rows="calcRows(field)"
                :placeholder="field.placeholder"
                :value="builderStore.getFieldValue(template, field.key)"
                @input="handleFieldInput(field.key, ($event.target as HTMLTextAreaElement).value)"
              />

              <input
                v-else
                :id="`field-${template.id}-${field.key}`"
                type="text"
                class="ap-input"
                :placeholder="field.placeholder"
                :value="builderStore.getFieldValue(template, field.key)"
                @input="handleFieldInput(field.key, ($event.target as HTMLInputElement).value)"
              />
            </div>
          </div>

          <!-- Collapsible Optional Fields -->
          <div v-if="splitFields.advanced.length" class="advanced-section">
            <button
              id="toggle-advanced-fields"
              type="button"
              class="advanced-toggle"
              :aria-expanded="showAdvancedFields"
              @click="showAdvancedFields = !showAdvancedFields"
            >
              <SlidersHorizontal :size="14" />
              <span>任意オプション（未入力でOK・{{ splitFields.advanced.length }}項目）</span>
              <ChevronUp v-if="showAdvancedFields" :size="15" class="adv-chevron" />
              <ChevronDown v-else :size="15" class="adv-chevron" />
            </button>

            <div v-if="showAdvancedFields" class="field-stack advanced-fields">
              <div v-for="field in splitFields.advanced" :key="field.key" class="field-item">
                <label :for="`field-${template.id}-${field.key}`" class="field-label">
                  <span>{{ field.label }}</span>
                  <span v-if="field.required" class="req-mark" aria-label="必須">*</span>
                </label>
                <p v-if="field.helpText" class="field-help">{{ field.helpText }}</p>

                <select
                  v-if="field.type === 'select'"
                  :id="`field-${template.id}-${field.key}`"
                  class="ap-select"
                  :value="builderStore.getFieldValue(template, field.key)"
                  @change="handleFieldInput(field.key, ($event.target as HTMLSelectElement).value)"
                >
                  <option v-for="opt in field.options ?? []" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>

                <textarea
                  v-else-if="shouldUseTextarea(field)"
                  :id="`field-${template.id}-${field.key}`"
                  class="ap-textarea"
                  :rows="calcRows(field)"
                  :placeholder="field.placeholder"
                  :value="builderStore.getFieldValue(template, field.key)"
                  @input="handleFieldInput(field.key, ($event.target as HTMLTextAreaElement).value)"
                />

                <input
                  v-else
                  :id="`field-${template.id}-${field.key}`"
                  type="text"
                  class="ap-input"
                  :placeholder="field.placeholder"
                  :value="builderStore.getFieldValue(template, field.key)"
                  @input="handleFieldInput(field.key, ($event.target as HTMLInputElement).value)"
                />
              </div>
            </div>
          </div>
        </section>

        <!-- Right Pane: Preview, Format Toggle, Quality, Tips, Citations -->
        <section class="preview-pane" aria-label="生成結果と公式根拠">
          <div class="preview-card surface-card">
            <div class="pane-head">
              <div>
                <h2>2. 生成プロンプトをコピー</h2>
                <span class="preview-stats">{{ charCount }} 文字 · {{ lineCount }} 行</span>
              </div>

              <div class="preview-head-actions">
                <div
                  v-if="supportsFormatToggle"
                  class="fmt-segment"
                  role="group"
                  aria-label="出力記法切替"
                >
                  <button
                    id="builder-format-md"
                    type="button"
                    :class="['fmt-btn', { 'fmt-btn-active': outputFormat === 'markdown' }]"
                    @click="outputFormat = 'markdown'"
                  >
                    MD
                  </button>
                  <button
                    id="builder-format-xml"
                    type="button"
                    :class="['fmt-btn', { 'fmt-btn-active': outputFormat === 'xml' }]"
                    @click="outputFormat = 'xml'"
                  >
                    XML
                  </button>
                </div>

                <CopyButton
                  :text="activePreviewText || quickFallbackText"
                  :label="activePreviewText ? 'プロンプトをコピー' : '即実行ベースをコピー'"
                  copied-label="コピー完了！"
                  variant="primary"
                />
              </div>
            </div>

            <p class="format-rationale">{{ formatRationale }}</p>

            <div v-if="renderedOutput.targetFilePath" class="target-path-bar">
              <div class="target-path-left">
                <FolderOutput :size="14" />
                <span>保存先:</span>
                <code class="target-path-code">{{ renderedOutput.targetFilePath }}</code>
              </div>
              <CopyButton
                :text="renderedOutput.targetFilePath"
                label="パスをコピー"
                copied-label="済"
                variant="ghost"
                size="sm"
              />
            </div>

            <div v-if="renderedOutput.sections?.length" class="section-tabs" role="tablist">
              <button
                type="button"
                :class="['ap-pill', { 'ap-pill-active': activeSectionTab === 'all' }]"
                @click="activeSectionTab = 'all'"
              >
                すべて
              </button>
              <button
                v-for="sec in renderedOutput.sections"
                :key="sec.id"
                type="button"
                :class="['ap-pill', { 'ap-pill-active': activeSectionTab === sec.id }]"
                @click="activeSectionTab = sec.id"
              >
                {{ sec.label }}
              </button>
            </div>

            <div class="code-output-wrap">
              <pre v-if="activePreviewText" class="code-output"><code>{{ activePreviewText }}</code></pre>
              <div v-else class="code-empty">
                <p>左のフォームに入力すると、ここにリアルタイムでプロンプトが生成されます。</p>
                <div class="code-empty-actions">
                  <button
                    v-if="template.presets.length"
                    type="button"
                    class="ap-btn ap-btn-secondary ap-btn-sm"
                    @click="handleApplyPreset(0)"
                  >
                    <Sparkles :size="13" />
                    <span>記入例サンプルを挿入</span>
                  </button>
                  <CopyButton
                    :text="quickFallbackText"
                    label="即実行ベース文をそのままコピー"
                    copied-label="コピー完了！"
                    variant="primary"
                    size="sm"
                  />
                </div>
              </div>
            </div>

            <QualityChecklistPanel :evaluation="evaluation" />
          </div>

          <div class="tips-card surface-card">
            <div class="tips-head">
              <Lightbulb :size="15" class="tips-icon" />
              <h3>使いこなしのコツ</h3>
            </div>
            <ul class="tips-list">
              <li v-for="tip in template.bestPracticeTips" :key="tip">{{ tip }}</li>
            </ul>
          </div>

          <CitationList :citations="template.citations" />
        </section>
      </div>

      <!-- Mobile Sticky Bottom Copy Bar (< 1024px) -->
      <div class="mobile-sticky-bar" aria-label="クイックコピーバー">
        <div class="sticky-meta">
          <span :class="['sticky-rank', `sticky-rank-${evaluation.grade.toLowerCase()}`]">
            Rank {{ evaluation.grade }}
          </span>
          <span class="sticky-chars">{{ charCount }} 文字</span>
        </div>
        <CopyButton
          :text="activePreviewText || quickFallbackText"
          :label="activePreviewText ? 'プロンプトをコピー' : '即実行ベースをコピー'"
          copied-label="コピー完了！"
          variant="primary"
          size="sm"
        />
      </div>
    </template>

    <div v-else class="missing-card surface-card">
      <h1>指定されたテンプレートが見つかりませんでした</h1>
      <p>ID「{{ templateId }}」は現在の {{ platform.toUpperCase() }} カタログに存在しません。</p>
      <router-link :to="`/${platform}/prompts`" class="ap-btn ap-btn-primary">
        プロンプト一覧へ戻る
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.builder-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.context-bar {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.context-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.back-link:hover {
  color: var(--accent-text);
}

.context-right-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.builder-title {
  font-size: clamp(1.2rem, 2vw, 1.45rem);
}

.guidance-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.prefix-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.79rem;
  font-weight: 600;
  color: var(--text-primary);
  cursor: pointer;
}

.builder-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 18px;
  align-items: start;
}

.form-pane,
.preview-card,
.tips-card {
  padding: 18px 20px;
  min-width: 0;
  max-width: 100%;
}

.preview-pane {
  display: flex;
  flex-direction: column;
  gap: 14px;
  position: sticky;
  top: 72px;
  min-width: 0;
  max-width: 100%;
}

.preview-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-subtle);
}

.pane-head h2 {
  font-size: 0.95rem;
}

.preview-stats {
  font-family: var(--font-mono);
  font-size: 0.73rem;
  color: var(--text-muted);
}

.pane-actions,
.inline-confirm {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.primary-fields {
  margin-top: 14px;
}

.field-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.field-label {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.req-mark {
  color: var(--danger);
}

.field-help {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.advanced-section {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px dashed var(--border-default);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.advanced-toggle {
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

.advanced-toggle:hover {
  border-color: var(--border-strong);
  color: var(--text-primary);
}

.adv-chevron {
  margin-left: auto;
}

.target-path-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--radius-sm);
  background: var(--accent-soft);
  border: 1px solid var(--accent-border);
  flex-wrap: wrap;
  min-width: 0;
}

.target-path-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--accent-text);
  font-size: 0.8rem;
  font-weight: 600;
  min-width: 0;
  flex-wrap: wrap;
}

.target-path-code {
  font-weight: 700;
  overflow-wrap: anywhere;
}

.section-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.preview-head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.fmt-segment {
  display: inline-flex;
  padding: 2px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-default);
  border-radius: 7px;
  height: 28px;
}

.fmt-btn {
  border: none;
  background: transparent;
  padding: 0 9px;
  border-radius: 5px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--ease-fast);
}

.fmt-btn-active {
  background: var(--bg-surface);
  color: var(--accent-text);
  box-shadow: var(--shadow-xs);
}

.format-rationale {
  font-size: 0.74rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.code-output-wrap {
  background: var(--bg-code);
  color: var(--text-code);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  max-height: 520px;
  overflow: auto;
  min-width: 0;
  max-width: 100%;
}

.code-output {
  margin: 0;
  font-size: 0.81rem;
  line-height: 1.62;
  white-space: pre-wrap;
  word-break: break-word;
}

.code-empty {
  font-size: 0.82rem;
  color: #b4bece;
  text-align: center;
  padding: 28px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.code-empty-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  width: 100%;
}

.code-empty-actions > * {
  max-width: 100%;
}

.tips-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tips-head {
  display: flex;
  align-items: center;
  gap: 6px;
}

.tips-head h3 {
  font-size: 0.88rem;
}

.tips-icon {
  color: var(--warning);
}

.tips-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.tips-list li {
  position: relative;
  padding-left: 13px;
}

.tips-list li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: var(--accent);
  font-weight: 700;
}

.mobile-sticky-bar {
  display: none;
}

.missing-card {
  padding: 28px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

@media (max-width: 1024px) {
  .builder-page {
    padding-bottom: 84px;
  }

  .builder-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .preview-pane {
    position: static;
  }

  .form-pane,
  .preview-card,
  .tips-card {
    padding: 16px;
  }

  .mobile-sticky-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 45;
    padding: 10px 16px;
    background: color-mix(in srgb, var(--bg-surface) 96%, transparent);
    backdrop-filter: blur(10px);
    border-top: 1px solid var(--border-default);
    box-shadow: 0 -4px 16px rgba(18, 20, 26, 0.08);
  }

  .sticky-meta {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .sticky-rank {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: var(--radius-full);
  }

  .sticky-rank-a {
    background: var(--success-soft);
    color: var(--success);
  }

  .sticky-rank-b {
    background: var(--info-soft);
    color: var(--info);
  }

  .sticky-rank-c {
    background: var(--warning-soft);
    color: var(--warning);
  }

  .sticky-chars {
    font-family: var(--font-mono);
    font-size: 0.78rem;
    color: var(--text-secondary);
  }
}
</style>
