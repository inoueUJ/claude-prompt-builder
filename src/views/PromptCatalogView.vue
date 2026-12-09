<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowRight,
  GitCompareArrows,
  RotateCcw,
  Search,
} from 'lucide-vue-next'
import CopyButton from '@/components/common/CopyButton.vue'
import ProvenanceBadge from '@/components/common/ProvenanceBadge.vue'
import { PLATFORMS } from '@/data/platforms'
import {
  getCategoriesByPlatform,
  getCounterpartTemplate,
  getTemplatesByPlatform,
  isValidPlatform,
} from '@/data/registry'
import { renderPrompt } from '@/renderers'
import { useWorkspaceStore } from '@/stores/workspaceStore'
import type { ProvenanceKind } from '@/types/citation'
import type { OutputArtifactKind, PlatformId, PromptTemplate } from '@/types/prompt'

const route = useRoute()
const router = useRouter()
const workspace = useWorkspaceStore()

const platform = computed<PlatformId>(() => {
  const p = route.params.platform
  return isValidPlatform(p) ? p : 'claude'
})

const platformMeta = computed(() => PLATFORMS[platform.value])
const categories = computed(() => getCategoriesByPlatform(platform.value))
const allTemplates = computed(() => getTemplatesByPlatform(platform.value))

watch(
  () => route.query,
  (q) => {
    if (typeof q.q === 'string') workspace.searchQuery = q.q
    if (typeof q.cat === 'string') workspace.selectedCategoryId = q.cat
    if (q.kind === 'prompt' || q.kind === 'asset') {
      workspace.selectedArtifactKind = q.kind
    }
    if (q.provenance === 'official' || q.provenance === 'popular-with-official-principles') {
      workspace.selectedProvenance = q.provenance
    }
  },
  { immediate: true },
)

const syncUrl = () => {
  const nextQuery: Record<string, string> = {}
  if (workspace.searchQuery.trim()) nextQuery.q = workspace.searchQuery.trim()
  if (workspace.selectedCategoryId !== 'all') nextQuery.cat = workspace.selectedCategoryId
  if (workspace.selectedArtifactKind !== 'all') nextQuery.kind = workspace.selectedArtifactKind
  if (workspace.selectedProvenance !== 'all') nextQuery.provenance = workspace.selectedProvenance
  router.replace({ query: nextQuery })
}

const filteredTemplates = computed(() => {
  const q = workspace.searchQuery.trim().toLowerCase()
  return allTemplates.value.filter((tpl) => {
    if (workspace.selectedCategoryId !== 'all' && tpl.categoryId !== workspace.selectedCategoryId) {
      return false
    }
    if (
      workspace.selectedArtifactKind !== 'all' &&
      tpl.artifactKind !== workspace.selectedArtifactKind
    ) {
      return false
    }
    if (
      workspace.selectedProvenance !== 'all' &&
      tpl.provenance !== workspace.selectedProvenance
    ) {
      return false
    }
    if (!q) return true
    const haystack = [
      tpl.title,
      tpl.shortTitle,
      tpl.summary,
      ...tpl.tags,
      ...(tpl.agyGuidance?.recommendedCommands ?? []),
      tpl.claudeGuidance?.structureLabel ?? '',
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
})

const hasActiveFilters = computed(
  () =>
    workspace.searchQuery.trim() !== '' ||
    workspace.selectedCategoryId !== 'all' ||
    workspace.selectedArtifactKind !== 'all' ||
    workspace.selectedProvenance !== 'all',
)

const getDefaultRenderedText = (tpl: PromptTemplate): string => {
  const preset = tpl.presets[0]
  if (!preset) return ''
  return renderPrompt(tpl, preset.values, { prefixCommandEnabled: true }).primary
}

const getCategoryLabel = (categoryId: string): string => {
  return categories.value.find((c) => c.id === categoryId)?.label ?? categoryId
}

const getPrimaryTechBadge = (tpl: PromptTemplate): string | null => {
  if (tpl.agyGuidance?.recommendedCommands?.length) {
    return tpl.agyGuidance.recommendedCommands.join(' ')
  }
  if (tpl.agyGuidance?.targetFilePathTemplate) {
    return tpl.agyGuidance.targetFilePathTemplate
  }
  if (tpl.claudeGuidance?.targetFilePathTemplate) {
    return tpl.claudeGuidance.targetFilePathTemplate
  }
  if (tpl.claudeGuidance?.structureLabel) {
    return tpl.claudeGuidance.structureLabel
  }
  return null
}

const setCategory = (id: string) => {
  workspace.selectedCategoryId = id
  syncUrl()
}

const onKindChange = (val: string) => {
  workspace.selectedArtifactKind = val as OutputArtifactKind | 'all'
  syncUrl()
}

const onProvenanceChange = (val: string) => {
  workspace.selectedProvenance = val as ProvenanceKind | 'all'
  syncUrl()
}

const clearFilters = () => {
  workspace.resetCatalogFilters()
  router.replace({ query: {} })
}
</script>

<template>
  <div class="catalog-page page-shell">
    <!-- Compact Single-Line Header + Inline Toolbar -->
    <header class="top-band">
      <div class="title-row">
        <div>
          <span class="platform-kicker">{{ platformMeta.name }}</span>
          <h1 class="page-title">
            実践プロンプト集
            <span class="title-count">{{ filteredTemplates.length }} / {{ allTemplates.length }}</span>
          </h1>
        </div>

        <div class="toolbar-controls">
          <div class="search-wrap">
            <Search :size="15" class="search-icon" />
            <input
              id="catalog-search"
              v-model="workspace.searchQuery"
              type="search"
              class="ap-input search-input"
              placeholder="検索（例: 敵対レビュー, /browser, SKILL.md）"
              @input="syncUrl"
            />
          </div>

          <select
            aria-label="出力種別フィルタ"
            class="ap-select compact-select"
            :value="workspace.selectedArtifactKind"
            @change="onKindChange(($event.target as HTMLSelectElement).value)"
          >
            <option value="all">種別: すべて</option>
            <option value="prompt">実行プロンプト</option>
            <option value="asset">.md 設定資産</option>
          </select>

          <select
            aria-label="根拠区分フィルタ"
            class="ap-select compact-select"
            :value="workspace.selectedProvenance"
            @change="onProvenanceChange(($event.target as HTMLSelectElement).value)"
          >
            <option value="all">根拠: すべて</option>
            <option value="official">Official Verified</option>
            <option value="popular-with-official-principles">Popular × Official</option>
          </select>

          <button
            v-if="hasActiveFilters"
            type="button"
            class="ap-btn ap-btn-ghost ap-btn-sm"
            @click="clearFilters"
          >
            <RotateCcw :size="13" />
            <span>リセット</span>
          </button>
        </div>
      </div>

      <!-- Clean Single Category Bar -->
      <div class="category-strip" role="tablist" aria-label="カテゴリ">
        <button
          type="button"
          :class="['cat-tab', { 'cat-tab-active': workspace.selectedCategoryId === 'all' }]"
          @click="setCategory('all')"
        >
          すべて
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          :class="['cat-tab', { 'cat-tab-active': workspace.selectedCategoryId === cat.id }]"
          @click="setCategory(cat.id)"
        >
          {{ cat.label }}
        </button>
      </div>
    </header>

    <!-- Calm, Scannable Card Grid (immediately visible above the fold) -->
    <section v-if="filteredTemplates.length" class="card-grid">
      <article v-for="tpl in filteredTemplates" :key="tpl.id" class="prompt-card surface-card">
        <div class="card-top-meta">
          <span class="card-category">{{ getCategoryLabel(tpl.categoryId) }}</span>
          <ProvenanceBadge :provenance="tpl.provenance" />
        </div>

        <h2 class="card-title">
          <router-link :to="`/${platform}/prompts/${tpl.id}`" class="card-title-link">
            {{ tpl.shortTitle }}
          </router-link>
        </h2>

        <p class="card-summary">{{ tpl.summary }}</p>

        <div class="card-key-row">
          <span v-if="getPrimaryTechBadge(tpl)" class="ap-badge ap-badge-accent ap-badge-mono">
            {{ getPrimaryTechBadge(tpl) }}
          </span>
          <router-link
            v-if="getCounterpartTemplate(tpl)"
            :to="`/${tpl.counterpartId!.platform}/prompts/${tpl.counterpartId!.id}`"
            class="peer-chip"
            :title="`${tpl.counterpartId!.platform === 'agy' ? 'AGY版' : 'Claude版'}と比較`"
          >
            <GitCompareArrows :size="12" />
            <span>{{ tpl.counterpartId!.platform === 'agy' ? 'AGY版あり' : 'Claude版あり' }}</span>
          </router-link>
        </div>

        <div class="card-actions">
          <CopyButton
            :text="getDefaultRenderedText(tpl)"
            label="即コピー"
            copied-label="済"
            variant="secondary"
            size="sm"
          />
          <router-link
            :id="`open-builder-${tpl.id}`"
            :to="`/${platform}/prompts/${tpl.id}`"
            class="ap-btn ap-btn-primary ap-btn-sm"
          >
            <span>編集して使う</span>
            <ArrowRight :size="13" />
          </router-link>
        </div>
      </article>
    </section>

    <div v-else class="empty-state surface-card">
      <p>条件に一致するプロンプトが見つかりませんでした。</p>
      <button type="button" class="ap-btn ap-btn-secondary ap-btn-sm" @click="clearFilters">
        すべてのフィルタをリセット
      </button>
    </div>
  </div>
</template>

<style scoped>
.catalog-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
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
  gap: 14px;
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
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.title-count {
  font-family: var(--font-mono);
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-muted);
}

.toolbar-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.search-wrap {
  position: relative;
  width: 260px;
}

.search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.search-input {
  padding: 7px 11px 7px 34px;
  font-size: 0.84rem;
}

.compact-select {
  width: auto;
  padding: 7px 10px;
  font-size: 0.82rem;
}

.category-strip {
  display: flex;
  align-items: center;
  gap: 6px;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 10px;
  overflow-x: auto;
  scrollbar-width: none;
}

.category-strip::-webkit-scrollbar {
  display: none;
}

.cat-tab {
  border: 1px solid transparent;
  background: transparent;
  padding: 6px 12px;
  border-radius: var(--radius-full);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  white-space: nowrap;
  transition: all var(--ease-fast);
}

.cat-tab:hover {
  background: var(--bg-subtle);
  color: var(--text-primary);
}

.cat-tab-active {
  background: var(--accent);
  color: var(--text-inverse);
}

.cat-tab-active:hover {
  background: var(--accent-hover);
  color: var(--text-inverse);
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.prompt-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition:
    border-color var(--ease-fast),
    box-shadow var(--ease-fast);
}

.prompt-card:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-md);
}

.card-top-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.card-category {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-muted);
}

.card-title {
  font-size: 1.02rem;
  line-height: 1.35;
}

.card-title-link:hover {
  color: var(--accent-text);
  text-decoration: underline;
}

.card-summary {
  font-size: 0.83rem;
  color: var(--text-secondary);
  line-height: 1.58;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.card-key-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
}

.peer-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--text-muted);
}

.peer-chip:hover {
  color: var(--accent-text);
  text-decoration: underline;
}

.card-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--border-subtle);
}

.empty-state {
  padding: 36px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--text-secondary);
}

@media (max-width: 1080px) {
  .card-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .toolbar-controls {
    width: 100%;
  }

  .search-wrap {
    width: 100%;
  }

  .compact-select {
    flex: 1;
  }

  .card-grid {
    grid-template-columns: 1fr;
  }
}
</style>
