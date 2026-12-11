<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Eye,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-vue-next'
import CopyButton from '@/components/common/CopyButton.vue'
import QuickPromptModal from '@/components/prompts/QuickPromptModal.vue'
import { PLATFORMS } from '@/data/platforms'
import {
  getCategoriesByPlatform,
  getTemplatesByPlatform,
  isValidPlatform,
} from '@/data/registry'
import { renderQuickPrompt } from '@/renderers'
import { useWorkspaceStore } from '@/stores/workspaceStore'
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

const selectedPhase = ref<'all' | '0→1' | '1→N'>('all')
const viewMode = ref<'grid' | 'list'>('grid')
const previewTemplate = ref<PromptTemplate | null>(null)

watch(
  () => route.query,
  (q) => {
    if (typeof q.q === 'string') workspace.searchQuery = q.q
    if (typeof q.cat === 'string') workspace.selectedCategoryId = q.cat
    if (q.kind === 'prompt' || q.kind === 'asset') {
      workspace.selectedArtifactKind = q.kind
    }
    if (q.phase === '0→1' || q.phase === '1→N') {
      selectedPhase.value = q.phase
    }
  },
  { immediate: true },
)

const searchPlaceholder = computed(() =>
  platform.value === 'claude'
    ? '検索（例: 敵対レビュー, ハーネス棚卸し, CLAUDE.md, Long Context）'
    : '検索（例: /browser, /swarm, 引き算監査, AGENTS.md, 敵対レビュー）',
)

const syncUrl = () => {
  const nextQuery: Record<string, string> = {}
  if (workspace.searchQuery.trim()) nextQuery.q = workspace.searchQuery.trim()
  if (workspace.selectedCategoryId !== 'all') nextQuery.cat = workspace.selectedCategoryId
  if (workspace.selectedArtifactKind !== 'all') nextQuery.kind = workspace.selectedArtifactKind
  if (selectedPhase.value !== 'all') nextQuery.phase = selectedPhase.value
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
    if (selectedPhase.value !== 'all' && !tpl.tags.includes(selectedPhase.value)) {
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
    selectedPhase.value !== 'all',
)

const getQuickRenderedText = (tpl: PromptTemplate): string =>
  renderQuickPrompt(tpl, { prefixCommandEnabled: true })

const getPrimaryTechBadge = (tpl: PromptTemplate): string | null => {
  if (tpl.agyGuidance?.recommendedCommands?.length) {
    return tpl.agyGuidance.recommendedCommands[0]
  }
  if (tpl.agyGuidance?.targetFilePathTemplate) {
    return tpl.id === 'agy-rules-setup' ? 'AGENTS.md / rules' : 'SKILL.md'
  }
  if (tpl.claudeGuidance?.targetFilePathTemplate) {
    return tpl.claudeGuidance.targetFilePathTemplate === 'CLAUDE.md' ? 'CLAUDE.md' : 'SKILL.md'
  }
  if (tpl.renderer === 'claude-long-context') return 'Long Context'
  if (tpl.renderer === 'claude-few-shot') return 'Few-shot'
  if (tpl.renderer === 'claude-system-user') return 'System + User'
  if (tpl.tags.includes('ハーネス設計')) return '引き算監査'
  if (tpl.tags.includes('敵対レビュー')) return '敵対レビュー'
  return tpl.tags[0] ?? null
}

const setCategory = (id: string) => {
  workspace.selectedCategoryId = id
  syncUrl()
}

const onKindChange = (val: string) => {
  workspace.selectedArtifactKind = val as OutputArtifactKind | 'all'
  syncUrl()
}

const onPhaseChange = (val: string) => {
  selectedPhase.value = val as 'all' | '0→1' | '1→N'
  syncUrl()
}

const clearFilters = () => {
  workspace.resetCatalogFilters()
  selectedPhase.value = 'all'
  router.replace({ query: {} })
}
</script>

<template>
  <div class="catalog-page page-shell">
    <!-- Quiet Header + Compact Scale-Ready Toolbar -->
    <header class="top-band">
      <div class="title-row">
        <div>
          <span class="trust-sub">
            <ShieldCheck :size="13" />
            <span>{{ platformMeta.name }} · 全テンプレート「そのまま即コピー」＆公式一次根拠付き</span>
          </span>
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
              :placeholder="searchPlaceholder"
              @input="syncUrl"
            />
          </div>

          <select
            aria-label="フェーズ絞り込み"
            class="ap-select compact-select"
            :value="selectedPhase"
            @change="onPhaseChange(($event.target as HTMLSelectElement).value)"
          >
            <option value="all">フェーズ: すべて</option>
            <option value="0→1">0→1 新規立ち上げ</option>
            <option value="1→N">1→N 既存育成</option>
          </select>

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

          <div class="view-toggle" role="group" aria-label="表示切替">
            <button
              id="catalog-view-grid"
              type="button"
              :class="['view-btn', { 'view-btn-active': viewMode === 'grid' }]"
              aria-label="カード表示"
              @click="viewMode = 'grid'"
            >
              <LayoutGrid :size="14" />
            </button>
            <button
              id="catalog-view-list"
              type="button"
              :class="['view-btn', { 'view-btn-active': viewMode === 'list' }]"
              aria-label="コンパクトリスト表示"
              @click="viewMode = 'list'"
            >
              <List :size="14" />
            </button>
          </div>

          <button
            v-if="hasActiveFilters"
            type="button"
            class="ap-btn ap-btn-ghost ap-btn-sm"
            @click="clearFilters"
          >
            <RotateCcw :size="13" />
          </button>
        </div>
      </div>

      <!-- Clean Wrapping Category Bar -->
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

    <!-- Grid View: Strictly 4 Visual Elements per Card, Run-First Actions -->
    <section v-if="filteredTemplates.length && viewMode === 'grid'" class="card-grid">
      <article v-for="tpl in filteredTemplates" :key="tpl.id" class="prompt-card surface-card">
        <!-- Element 1: Title (opens Quick View Modal) + exception-only Popular pill -->
        <div class="card-title-row">
          <h2 class="card-title">
            <button
              :id="`preview-prompt-${tpl.id}`"
              type="button"
              class="card-title-btn"
              @click="previewTemplate = tpl"
            >
              <span>{{ tpl.shortTitle }}</span>
              <Eye :size="13" class="title-eye" aria-hidden="true" />
            </button>
          </h2>
          <span
            v-if="tpl.provenance === 'popular-with-official-principles'"
            class="popular-tag"
            title="人気実践パターン × 公式原則"
          >
            <Sparkles :size="11" />
            <span>Popular</span>
          </span>
        </div>

        <!-- Element 2: Concise 2-Line Summary -->
        <p class="card-summary">{{ tpl.summary }}</p>

        <!-- Element 3 & 4: Single Primary Chip + Run-First Action Bar -->
        <div class="card-footer">
          <span v-if="getPrimaryTechBadge(tpl)" class="key-chip">
            {{ getPrimaryTechBadge(tpl) }}
          </span>
          <div class="card-actions">
            <CopyButton
              :text="getQuickRenderedText(tpl)"
              label="即コピー"
              copied-label="済"
              variant="primary"
              size="sm"
            />
            <router-link
              :id="`open-builder-${tpl.id}`"
              :to="`/${platform}/prompts/${tpl.id}`"
              class="ap-btn ap-btn-secondary ap-btn-sm"
              title="フォームで詳細にカスタマイズ"
            >
              <SlidersHorizontal :size="12" />
              <span>編集</span>
            </router-link>
          </div>
        </div>
      </article>
    </section>

    <!-- Compact List View -->
    <section v-else-if="filteredTemplates.length && viewMode === 'list'" class="list-wrap surface-card">
      <article v-for="tpl in filteredTemplates" :key="`list-${tpl.id}`" class="list-row">
        <div class="list-main">
          <div class="list-title-row">
            <button type="button" class="list-title-btn" @click="previewTemplate = tpl">
              {{ tpl.shortTitle }}
            </button>
            <span v-if="getPrimaryTechBadge(tpl)" class="key-chip">
              {{ getPrimaryTechBadge(tpl) }}
            </span>
            <span
              v-if="tpl.provenance === 'popular-with-official-principles'"
              class="popular-tag"
            >
              Popular
            </span>
          </div>
          <p class="list-summary">{{ tpl.summary }}</p>
        </div>

        <div class="card-actions">
          <CopyButton
            :text="getQuickRenderedText(tpl)"
            label="即コピー"
            copied-label="済"
            variant="primary"
            size="sm"
          />
          <router-link
            :to="`/${platform}/prompts/${tpl.id}`"
            class="ap-btn ap-btn-secondary ap-btn-sm"
          >
            <SlidersHorizontal :size="12" />
            <span>編集</span>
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

    <QuickPromptModal :template="previewTemplate" @close="previewTemplate = null" />
  </div>
</template>

<style scoped>
.catalog-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.top-band {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.title-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.trust-sub {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--success);
  margin-bottom: 2px;
}

.page-title {
  font-size: clamp(1.35rem, 2.3vw, 1.7rem);
  display: flex;
  align-items: baseline;
  gap: 9px;
}

.title-count {
  font-family: var(--font-mono);
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-muted);
}

.toolbar-controls {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.search-wrap {
  position: relative;
  width: 280px;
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
  font-size: 0.82rem;
}

.compact-select {
  width: auto;
  padding: 7px 10px;
  font-size: 0.8rem;
}

.view-toggle {
  display: inline-flex;
  padding: 2px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
}

.view-btn {
  border: none;
  background: transparent;
  padding: 5px 7px;
  border-radius: 5px;
  color: var(--text-muted);
  cursor: pointer;
  display: inline-flex;
}

.view-btn-active {
  background: var(--bg-surface);
  color: var(--text-primary);
  box-shadow: var(--shadow-xs);
}

.category-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 10px;
}

.cat-tab {
  border: 1px solid transparent;
  background: transparent;
  padding: 5px 11px;
  border-radius: var(--radius-full);
  font-size: 0.8rem;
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

/* Calm 4-Element Cards */
.card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.prompt-card {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  max-width: 100%;
  transition:
    border-color var(--ease-fast),
    box-shadow var(--ease-fast);
}

.prompt-card:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-md);
}

.card-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.card-title {
  font-size: 0.98rem;
  line-height: 1.38;
  min-width: 0;
}

.card-title-btn {
  border: none;
  background: transparent;
  padding: 0;
  text-align: left;
  font: inherit;
  color: var(--text-primary);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
}

.card-title-btn:hover {
  color: var(--accent-text);
  text-decoration: underline;
}

.title-eye {
  color: var(--text-muted);
  opacity: 0.7;
  flex-shrink: 0;
}

.card-title-btn:hover .title-eye {
  color: var(--accent-text);
  opacity: 1;
}

.popular-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 7px;
  border-radius: var(--radius-full);
  background: var(--info-soft);
  border: 1px solid var(--info-border);
  color: var(--info);
  font-size: 0.7rem;
  font-weight: 700;
  flex-shrink: 0;
}

.card-summary {
  font-size: 0.82rem;
  color: var(--text-secondary);
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--border-subtle);
}

.key-chip {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--accent-text);
  background: var(--accent-soft);
  padding: 3px 8px;
  border-radius: var(--radius-xs);
  max-width: 130px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

/* Compact List Mode */
.list-wrap {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.list-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-subtle);
}

.list-row:last-child {
  border-bottom: none;
}

.list-main {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.list-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.list-title-btn {
  border: none;
  background: transparent;
  padding: 0;
  text-align: left;
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-primary);
  cursor: pointer;
}

.list-title-btn:hover {
  color: var(--accent-text);
  text-decoration: underline;
}

.list-summary {
  font-size: 0.8rem;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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

  .list-row {
    flex-direction: column;
    align-items: stretch;
  }

  .list-summary {
    white-space: normal;
  }
}
</style>
