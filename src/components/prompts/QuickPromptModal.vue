<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowRight, FileCode2, X } from 'lucide-vue-next'
import CopyButton from '@/components/common/CopyButton.vue'
import { canToggleFormat, getDefaultOutputFormat, renderQuickPrompt } from '@/renderers'
import type { OutputFormat, PromptTemplate } from '@/types/prompt'

const props = defineProps<{
  template: PromptTemplate | null
  builderQuery?: Record<string, string>
}>()

const emit = defineEmits<{
  close: []
}>()

const activeFormat = ref<OutputFormat>('markdown')
const prefixEnabled = ref(true)

watch(
  () => props.template,
  (tpl) => {
    if (!tpl) return
    activeFormat.value = getDefaultOutputFormat(tpl)
    prefixEnabled.value = Boolean(tpl.agyGuidance?.autoPrefixCommand)
  },
  { immediate: true },
)

const supportsFormatToggle = computed(() =>
  props.template ? canToggleFormat(props.template) : false,
)

const renderedText = computed(() => {
  if (!props.template) return ''
  return renderQuickPrompt(props.template, {
    format: activeFormat.value,
    prefixCommandEnabled: prefixEnabled.value,
  })
})

const formatHint = computed(() => {
  const tpl = props.template
  if (!tpl) return ''
  if (tpl.formatPolicy === 'fixed-md') {
    return '設定ファイル仕様のため Markdown 固定です（そのままコピーしてエージェントへ依頼できます）。'
  }
  if (tpl.formatPolicy === 'xml-recommended') {
    return '複数文書・例示・生設計書の構造衝突を防ぐため XML を既定にしています（最新モデルの記法差自体は縮小しています）。'
  }
  return '最新モデルでは MD / XML の基本性能差は小。本文に # 見出し付き資料を貼る場合のみ XML へ切替えると安全です。'
})

const builderLink = computed(() => {
  if (!props.template) return '/'
  return {
    path: `/${props.template.platform}/prompts/${props.template.id}`,
    query: props.builderQuery,
  }
})

const onKeydown = (e: KeyboardEvent) => {
  if (props.template && e.key === 'Escape') {
    e.preventDefault()
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="template"
      class="qp-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="`${template.shortTitle} 即実行プレビュー`"
      @click.self="emit('close')"
    >
      <div class="qp-modal">
        <header class="qp-head">
          <div class="qp-title-block">
            <span class="qp-kicker">
              <FileCode2 :size="13" />
              <span>{{ template.quickPromptNote ?? 'そのまま貼って即実行（Run）' }}</span>
            </span>
            <h2 class="qp-title">{{ template.shortTitle }}</h2>
          </div>

          <button type="button" class="qp-close" aria-label="閉じる" @click="emit('close')">
            <X :size="17" />
          </button>
        </header>

        <div class="qp-controls">
          <p class="qp-hint">{{ formatHint }}</p>

          <div class="qp-toggles">
            <label v-if="template.agyGuidance?.autoPrefixCommand" class="qp-prefix-check">
              <input v-model="prefixEnabled" type="checkbox" />
              <code>{{ template.agyGuidance.autoPrefixCommand }}</code>
            </label>

            <div
              v-if="supportsFormatToggle"
              class="fmt-segment"
              role="group"
              aria-label="出力記法切替"
            >
              <button
                type="button"
                :class="['fmt-btn', { 'fmt-btn-active': activeFormat === 'markdown' }]"
                @click="activeFormat = 'markdown'"
              >
                MD
              </button>
              <button
                type="button"
                :class="['fmt-btn', { 'fmt-btn-active': activeFormat === 'xml' }]"
                @click="activeFormat = 'xml'"
              >
                XML
              </button>
            </div>
          </div>
        </div>

        <div class="qp-code-wrap">
          <pre class="qp-code"><code>{{ renderedText }}</code></pre>
        </div>

        <footer class="qp-foot">
          <router-link :to="builderLink" class="ap-btn ap-btn-secondary ap-btn-sm" @click="emit('close')">
            <span>フォームで詳細カスタマイズ</span>
            <ArrowRight :size="13" />
          </router-link>

          <CopyButton
            :text="renderedText"
            label="このままコピー"
            copied-label="コピー完了！"
            variant="primary"
            size="sm"
          />
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.qp-backdrop {
  position: fixed;
  inset: 0;
  z-index: 110;
  background: rgba(18, 20, 26, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 16px;
}

.qp-modal {
  width: min(700px, 100%);
  max-height: min(86vh, 720px);
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  box-shadow: 0 24px 48px rgba(15, 17, 22, 0.24);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.qp-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 12px;
  border-bottom: 1px solid var(--border-subtle);
}

.qp-title-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.qp-kicker {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--accent-text);
}

.qp-title {
  font-size: 1.08rem;
  line-height: 1.35;
}

.qp-close {
  border: none;
  background: transparent;
  color: var(--text-muted);
  padding: 5px;
  border-radius: var(--radius-xs);
  cursor: pointer;
  display: inline-flex;
}

.qp-close:hover {
  background: var(--bg-subtle);
  color: var(--text-primary);
}

.qp-controls {
  padding: 10px 18px;
  background: var(--bg-page);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.qp-hint {
  font-size: 0.76rem;
  color: var(--text-secondary);
  flex: 1;
  min-width: 200px;
}

.qp-toggles {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.qp-prefix-check {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-primary);
  cursor: pointer;
}

.qp-prefix-check code {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  padding: 2px 5px;
  border-radius: 4px;
  background: var(--bg-subtle);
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

.qp-code-wrap {
  padding: 14px 18px;
  background: var(--bg-code);
  color: var(--text-code);
  overflow: auto;
  flex: 1;
}

.qp-code {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.64;
  white-space: pre-wrap;
  word-break: break-word;
}

.qp-foot {
  padding: 12px 18px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
