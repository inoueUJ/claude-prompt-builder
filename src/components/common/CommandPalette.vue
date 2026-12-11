<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, CornerDownLeft, FileCode2, Search, Terminal, X } from 'lucide-vue-next'
import {
  ALL_CHEATSHEETS,
  ALL_PLAYBOOKS,
  ALL_TEMPLATES,
} from '@/data/registry'
import type { PlatformId } from '@/types/prompt'

interface PaletteItem {
  id: string
  platform: PlatformId
  kind: 'playbook' | 'command' | 'file' | 'prompt'
  title: string
  subtitle: string
  to: string
  searchText: string
}

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const router = useRouter()
const query = ref('')
const activeIndex = ref(0)
const inputEl = ref<HTMLInputElement | null>(null)

const allItems: PaletteItem[] = (() => {
  const list: PaletteItem[] = []

  for (const tpl of ALL_TEMPLATES) {
    list.push({
      id: `prompt-${tpl.platform}-${tpl.id}`,
      platform: tpl.platform,
      kind: 'prompt',
      title: tpl.shortTitle,
      subtitle: tpl.summary,
      to: `/${tpl.platform}/prompts/${tpl.id}`,
      searchText: `${tpl.platform} ${tpl.title} ${tpl.shortTitle} ${tpl.summary} ${tpl.tags.join(' ')}`.toLowerCase(),
    })
  }

  for (const platform of ['claude', 'agy'] as const) {
    for (const step of ALL_PLAYBOOKS[platform].steps) {
      const phaseLabel = step.phase === 'zero-to-one' ? '0→1' : '1→N'
      list.push({
        id: `playbook-${step.id}`,
        platform,
        kind: 'playbook',
        title: `[${phaseLabel} STEP ${step.order}] ${step.title}`,
        subtitle: step.summary,
        to: `/${platform}/playbook?phase=${step.phase}&step=${step.order}`,
        searchText: `${platform} ${phaseLabel} ${step.title} ${step.summary} ${(step.commands ?? []).map((c) => `${c.command} ${c.when}`).join(' ')} ${(step.artifacts ?? []).join(' ')}`.toLowerCase(),
      })
    }

    for (const cmd of ALL_CHEATSHEETS[platform].commands) {
      list.push({
        id: `cmd-${cmd.id}`,
        platform,
        kind: 'command',
        title: cmd.command,
        subtitle: cmd.whenToUse,
        to: `/${platform}/cheatsheet?tab=commands&q=${encodeURIComponent(cmd.command)}`,
        searchText: `${platform} ${cmd.command} ${cmd.whenToUse} ${cmd.effect}`.toLowerCase(),
      })
    }

    for (const file of ALL_CHEATSHEETS[platform].assetFiles) {
      list.push({
        id: `file-${file.id}`,
        platform,
        kind: 'file',
        title: file.path,
        subtitle: file.role,
        to: `/${platform}/cheatsheet?tab=files&q=${encodeURIComponent(file.path)}`,
        searchText: `${platform} ${file.path} ${file.role} ${file.activationRule}`.toLowerCase(),
      })
    }
  }

  return list
})()

const filteredItems = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) {
    // Show a balanced top-8 curated jump list when query is empty
    return allItems.filter((i) => i.kind === 'prompt').slice(0, 8)
  }
  const tokens = q.split(/\s+/).filter(Boolean)
  return allItems
    .filter((item) => tokens.every((tk) => item.searchText.includes(tk)))
    .slice(0, 14)
})

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      query.value = ''
      activeIndex.value = 0
      await nextTick()
      inputEl.value?.focus()
    }
  },
)

watch(filteredItems, () => {
  activeIndex.value = 0
})

const selectItem = (item: PaletteItem) => {
  router.push(item.to)
  emit('close')
}

const onKeydown = (e: KeyboardEvent) => {
  if (!props.open) return
  if (e.key === 'Escape') {
    e.preventDefault()
    emit('close')
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (filteredItems.value.length > 0) {
      activeIndex.value = (activeIndex.value + 1) % filteredItems.value.length
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (filteredItems.value.length > 0) {
      activeIndex.value =
        (activeIndex.value - 1 + filteredItems.value.length) % filteredItems.value.length
    }
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const target = filteredItems.value[activeIndex.value]
    if (target) selectItem(target)
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})

const kindLabel: Record<PaletteItem['kind'], string> = {
  prompt: 'プロンプト',
  playbook: 'ワークフロー',
  command: 'コマンド',
  file: '設定ファイル',
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="クイック検索"
      @click.self="emit('close')"
    >
      <div class="palette-box">
        <div class="palette-input-row">
          <Search :size="16" class="palette-icon" />
          <input
            ref="inputEl"
            id="command-palette-input"
            v-model="query"
            type="text"
            class="palette-input"
            placeholder="Claude / AGY 横断検索（例: 敵対レビュー, /init, /browser, AGENTS.md, 1→N）"
            autocomplete="off"
          />
          <button type="button" class="palette-close" aria-label="閉じる" @click="emit('close')">
            <X :size="16" />
          </button>
        </div>

        <ul v-if="filteredItems.length" class="palette-list" role="listbox">
          <li
            v-for="(item, idx) in filteredItems"
            :key="item.id"
            role="option"
            :aria-selected="idx === activeIndex"
          >
            <button
              type="button"
              :class="['palette-row', { 'palette-row-active': idx === activeIndex }]"
              @mouseenter="activeIndex = idx"
              @click="selectItem(item)"
            >
              <span :class="['row-icon', `row-icon-${item.platform}`]">
                <FileCode2 v-if="item.kind === 'prompt'" :size="14" />
                <BookOpen v-else-if="item.kind === 'playbook'" :size="14" />
                <Terminal v-else :size="14" />
              </span>
              <span class="row-main">
                <span class="row-title">{{ item.title }}</span>
                <span class="row-sub">{{ item.subtitle }}</span>
              </span>
              <span class="row-meta">
                <span :class="['row-platform', `row-platform-${item.platform}`]">
                  {{ item.platform === 'claude' ? 'Claude' : 'AGY' }}
                </span>
                <span class="row-kind">{{ kindLabel[item.kind] }}</span>
              </span>
            </button>
          </li>
        </ul>

        <div v-else class="palette-empty">一致する項目がありません。別のキーワードを試してください。</div>

        <div class="palette-footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> 移動</span>
          <span><kbd><CornerDownLeft :size="11" /></kbd> 開く</span>
          <span><kbd>Esc</kbd> 閉じる</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.palette-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(18, 20, 26, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 10vh 16px 24px;
}

.palette-box {
  width: min(640px, 100%);
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  box-shadow: 0 24px 48px rgba(15, 17, 22, 0.22);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.palette-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border-subtle);
}

.palette-icon {
  color: var(--text-muted);
  flex-shrink: 0;
}

.palette-input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 0.94rem;
  color: var(--text-primary);
}

.palette-close {
  border: none;
  background: transparent;
  color: var(--text-muted);
  padding: 4px;
  border-radius: var(--radius-xs);
  cursor: pointer;
  display: inline-flex;
}

.palette-close:hover {
  background: var(--bg-subtle);
  color: var(--text-primary);
}

.palette-list {
  list-style: none;
  max-height: min(56vh, 420px);
  overflow-y: auto;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.palette-row {
  width: 100%;
  border: none;
  background: transparent;
  padding: 9px 10px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  cursor: pointer;
}

.palette-row-active {
  background: var(--bg-subtle);
}

.row-icon {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.row-icon-claude {
  background: var(--claude-soft);
  color: var(--claude-text);
}

.row-icon-agy {
  background: var(--agy-soft);
  color: var(--agy-text);
}

.row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.row-title {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-sub {
  font-size: 0.75rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.row-platform {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: var(--radius-full);
}

.row-platform-claude {
  background: var(--claude-soft);
  color: var(--claude-text);
}

.row-platform-agy {
  background: var(--agy-soft);
  color: var(--agy-text);
}

.row-kind {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.palette-empty {
  padding: 28px 16px;
  text-align: center;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.palette-footer {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 14px;
  background: var(--bg-page);
  border-top: 1px solid var(--border-subtle);
  font-size: 0.72rem;
  color: var(--text-muted);
}

.palette-footer kbd {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  padding: 1px 5px;
  border-radius: 4px;
  border: 1px solid var(--border-default);
  background: var(--bg-surface);
  display: inline-flex;
  align-items: center;
  margin-right: 3px;
}

@media (max-width: 640px) {
  .row-kind {
    display: none;
  }
}
</style>
