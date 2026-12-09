<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ArrowLeft,
  FolderOutput,
  GitCompareArrows,
  Lightbulb,
  RotateCcw,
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
import { renderPrompt } from '@/renderers'
import { useBuilderStore } from '@/stores/builderStore'
import type { PlatformId, PromptFieldDef } from '@/types/prompt'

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

const confirmReset = ref(false)
const activeSectionTab = ref<string>('all')

watch(
  template,
  (tpl) => {
    confirmReset.value = false
    activeSectionTab.value = 'all'
    if (tpl) {
      const draft = builderStore.getDraft(tpl)
      const isAllEmpty = Object.values(draft).every((v) => !v.trim())
      if (isAllEmpty && tpl.presets[0]) {
        builderStore.applyPreset(tpl, tpl.presets[0])
      }
    }
  },
  { immediate: true },
)

const groupedFields = computed(() => {
  if (!template.value) return []
  const map = new Map<string, PromptFieldDef[]>()
  for (const field of template.value.fields) {
    const list = map.get(field.group) ?? []
    list.push(field)
    map.set(field.group, list)
  }
  return Array.from(map.entries()).map(([group, fields]) => ({
    group,
    fields,
    // Avoid redundant group header when a group has a single field with a similar label
    showHeader: fields.length > 1,
  }))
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

const renderedOutput = computed(() => {
  if (!template.value) return { primary: '' }
  return renderPrompt(template.value, currentDraft.value, {
    prefixCommandEnabled: prefixEnabled.value,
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
  return evaluatePrompt(template.value, currentDraft.value, renderedOutput.value)
})

const charCount = computed(() => activePreviewText.value.length)
const lineCount = computed(() =>
  activePreviewText.value ? activePreviewText.value.split('\n').length : 0,
)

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
      <!-- Cohesive Single Header Card -->
      <header class="context-bar surface-card">
        <div class="context-top">
          <router-link :to="`/${platform}/prompts`" class="back-link">
            <ArrowLeft :size="14" />
            <span>プロンプト集へ</span>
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
        <p class="builder-summary">{{ template.summary }}</p>

        <!-- Inline Platform Guidance Strip -->
        <div class="guidance-row">
          <template v-if="template.claudeGuidance">
            <span class="ap-badge ap-badge-accent">{{ template.claudeGuidance.structureLabel }}</span>
            <span v-if="template.claudeGuidance.recommendedEffort" class="ap-badge ap-badge-mono">
              effort: {{ template.claudeGuidance.recommendedEffort }}
            </span>
            <span v-if="template.claudeGuidance.adaptiveThinkingNote" class="guidance-note">
              {{ template.claudeGuidance.adaptiveThinkingNote }}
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
              <span>先頭に <code class="ap-code-inline">{{ template.agyGuidance.autoPrefixCommand }}</code> を自動付与</span>
            </label>
            <span v-if="template.agyGuidance.artifactHint" class="guidance-note">
              {{ template.agyGuidance.artifactHint }}
            </span>
          </template>
        </div>
      </header>

      <!-- Clean Two-Pane Builder -->
      <div class="builder-grid">
        <!-- Left Pane: Dynamic Form -->
        <section class="form-pane surface-card" aria-label="プロンプト入力フォーム">
          <div class="pane-head">
            <h2>1. 内容をカスタマイズ</h2>
            <div class="pane-actions">
              <button
                v-for="(preset, idx) in template.presets"
                :key="preset.id"
                type="button"
                class="ap-btn ap-btn-secondary ap-btn-sm"
                @click="handleApplyPreset(idx)"
              >
                <Sparkles :size="13" />
                <span>サンプル挿入</span>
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

          <div class="form-groups">
            <div v-for="section in groupedFields" :key="section.group" class="field-group">
              <h3 v-if="section.showHeader" class="group-title">{{ section.group }}</h3>
              <div class="field-stack">
                <div v-for="field in section.fields" :key="field.key" class="field-item">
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
                    <option
                      v-for="opt in field.options ?? []"
                      :key="opt.value"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </option>
                  </select>

                  <textarea
                    v-else-if="field.type === 'textarea'"
                    :id="`field-${template.id}-${field.key}`"
                    class="ap-textarea"
                    :rows="field.rows ?? 3"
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
          </div>
        </section>

        <!-- Right Pane: Preview, Quality, Tips, Citations -->
        <section class="preview-pane" aria-label="生成結果と公式根拠">
          <div class="preview-card surface-card">
            <div class="pane-head">
              <div>
                <h2>2. 生成プロンプトをコピー</h2>
                <span class="preview-stats">{{ charCount }} 文字 · {{ lineCount }} 行</span>
              </div>
              <CopyButton
                :text="activePreviewText"
                label="プロンプトをコピー"
                copied-label="コピー完了！"
                variant="primary"
              />
            </div>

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
                左のフォームに入力するか「サンプル挿入」を押すと、ここにプロンプトが生成されます。
              </div>
            </div>

            <QualityChecklistPanel :evaluation="evaluation" />
          </div>

          <!-- Compact Tips -->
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
  gap: 16px;
}

.context-bar {
  padding: 16px 20px;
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
  font-size: clamp(1.25rem, 2.2vw, 1.55rem);
}

.builder-summary {
  font-size: 0.88rem;
  color: var(--text-secondary);
}

.guidance-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 8px;
  border-top: 1px solid var(--border-subtle);
}

.prefix-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-primary);
  cursor: pointer;
}

.guidance-note {
  font-size: 0.78rem;
  color: var(--text-muted);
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
}

.preview-pane {
  display: flex;
  flex-direction: column;
  gap: 14px;
  position: sticky;
  top: 72px;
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
  font-size: 0.96rem;
}

.preview-stats {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--text-muted);
}

.pane-actions,
.inline-confirm {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.form-groups {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 14px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.group-title {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--accent-text);
  padding-bottom: 4px;
  border-bottom: 1px solid var(--border-subtle);
}

.field-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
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
}

.target-path-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--accent-text);
  font-size: 0.8rem;
  font-weight: 600;
}

.target-path-code {
  font-weight: 700;
}

.section-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.code-output-wrap {
  background: var(--bg-code);
  color: var(--text-code);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  max-height: 440px;
  overflow: auto;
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
  color: #9ba5b5;
  text-align: center;
  padding: 32px 12px;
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

.missing-card {
  padding: 28px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

@media (max-width: 1024px) {
  .builder-grid {
    grid-template-columns: 1fr;
  }

  .preview-pane {
    position: static;
  }
}
</style>
