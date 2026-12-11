<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  ExternalLink,
  FolderTree,
  Search,
  Terminal,
} from 'lucide-vue-next'
import CopyButton from '@/components/common/CopyButton.vue'
import { PLATFORMS } from '@/data/platforms'
import { getCheatsheetByPlatform, isValidPlatform } from '@/data/registry'
import type {
  AssetAdoptionTiming,
  CommandFrequency,
  CommandLifecycleStage,
} from '@/types/cheatsheet'
import type { PlatformId } from '@/types/prompt'

const route = useRoute()

const platform = computed<PlatformId>(() => {
  const p = route.params.platform
  return isValidPlatform(p) ? p : 'claude'
})

const platformMeta = computed(() => PLATFORMS[platform.value])
const cheatsheet = computed(() => getCheatsheetByPlatform(platform.value))

type SheetTab = 'commands' | 'files' | 'decisions' | 'deprecations'
const activeTab = ref<SheetTab>('commands')
const query = ref('')
const selectedStage = ref<CommandLifecycleStage | 'all'>('all')
const coreOnly = ref(false)

watch(
  () => [route.params.platform, route.query.tab, route.query.q],
  ([, qTab, qSearch]) => {
    if (qTab === 'commands' || qTab === 'files' || qTab === 'decisions' || qTab === 'deprecations') {
      activeTab.value = qTab
    }
    query.value = typeof qSearch === 'string' ? qSearch : ''
    selectedStage.value = 'all'
    coreOnly.value = false
  },
  { immediate: true },
)

const searchPlaceholder = computed(() =>
  platform.value === 'claude'
    ? '検索（例: /init, /plan, CLAUDE.md, hooks）'
    : '検索（例: /browser, /grill-me, AGENTS.md, SKILL.md）',
)

const stageLabels: Record<CommandLifecycleStage | 'all', string> = {
  all: 'すべて',
  setup: '1. 初期セットアップ',
  plan: '2. 設計・計画',
  execute: '3. 実装・並列',
  verify: '4. 検証・出荷',
  session: '5. セッション・資産化',
}

const frequencyLabels: Record<CommandFrequency, string> = {
  core: '基本',
  situational: '必要時のみ',
  emergency: '脱線時のみ',
}

const adoptionTimingLabels: Record<AssetAdoptionTiming, string> = {
  'start-here': 'まずこれ1つから',
  'grow-later': '規模が育ったら',
  'strict-only': '例外ゼロ規約が出たら',
}

const coreCommandCount = computed(
  () => cheatsheet.value.commands.filter((item) => item.frequency === 'core').length,
)

const filteredCommands = computed(() => {
  const q = query.value.trim().toLowerCase()
  return cheatsheet.value.commands.filter((item) => {
    if (selectedStage.value !== 'all' && item.stage !== selectedStage.value) return false
    if (coreOnly.value && item.frequency !== 'core') return false
    if (!q) return true
    return (
      item.command.toLowerCase().includes(q) ||
      item.whenToUse.toLowerCase().includes(q) ||
      item.effect.toLowerCase().includes(q)
    )
  })
})

const filteredFiles = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return cheatsheet.value.assetFiles
  return cheatsheet.value.assetFiles.filter(
    (item) =>
      item.path.toLowerCase().includes(q) ||
      item.role.toLowerCase().includes(q) ||
      item.activationRule.toLowerCase().includes(q),
  )
})

const filteredDeprecations = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return cheatsheet.value.deprecations
  return cheatsheet.value.deprecations.filter(
    (item) =>
      item.deprecatedItem.toLowerCase().includes(q) ||
      item.status.toLowerCase().includes(q) ||
      item.replacement.toLowerCase().includes(q),
  )
})

const folderTreePreview = computed(() => {
  if (platform.value === 'claude') {
    return `your-project/
├── CLAUDE.md                     # 常時読込（200行未満・コマンド/罠/規約）
├── CLAUDE.local.md               # 個人メモ（.gitignore推奨）
└── .claude/
    ├── rules/*.md                # paths: 指定の領域限定ルール
    ├── skills/<name>/SKILL.md    # 再利用手順（500行未満・Progressive Disclosure）
    ├── agents/<name>.md          # 隔離サブエージェント（tools/model制御）
    └── settings.json             # Hooks / permissions.deny（例外ゼロの決定論強制）`
  }
  return `your-project/
├── AGENTS.md (or GEMINI.md)      # 常時有効の全体ルール（公式上限24 KB・目安200行未満）
└── .agents/
    ├── rules/*.md                # trigger: always_on / glob / model_decision / manual
    ├── skills/<name>/SKILL.md    # 再利用手順（500行未満・Negative triggers推奨）
    ├── agents/<name>.md          # カスタムサブエージェント（tools/model/sandbox）
    └── hooks.json                # PreToolUse / PostToolUse の確定的ガードレール`
})
</script>

<template>
  <div class="cheatsheet-page page-shell">
    <header class="top-band">
      <div class="title-row">
        <div>
          <span class="platform-kicker">{{ platformMeta.name }}</span>
          <h1 class="page-title">コマンド＆ファイル早見表</h1>
        </div>

        <div class="search-wrap">
          <Search :size="15" class="search-icon" />
          <input
            id="cheatsheet-search"
            v-model="query"
            type="search"
            class="ap-input search-input"
            :placeholder="searchPlaceholder"
          />
        </div>
      </div>

      <div class="sheet-tabs" role="tablist" aria-label="早見表カテゴリ">
        <button
          id="tab-cheatsheet-commands"
          type="button"
          role="tab"
          :aria-selected="activeTab === 'commands'"
          :class="['sheet-tab', { 'sheet-tab-active': activeTab === 'commands' }]"
          @click="activeTab = 'commands'"
        >
          <Terminal :size="14" />
          <span>コマンド一覧</span>
          <span class="tab-count">{{ filteredCommands.length }}</span>
        </button>

        <button
          id="tab-cheatsheet-files"
          type="button"
          role="tab"
          :aria-selected="activeTab === 'files'"
          :class="['sheet-tab', { 'sheet-tab-active': activeTab === 'files' }]"
          @click="activeTab = 'files'"
        >
          <FolderTree :size="14" />
          <span>.md 配置図</span>
          <span class="tab-count">{{ filteredFiles.length }}</span>
        </button>

        <button
          id="tab-cheatsheet-decisions"
          type="button"
          role="tab"
          :aria-selected="activeTab === 'decisions'"
          :class="['sheet-tab', { 'sheet-tab-active': activeTab === 'decisions' }]"
          @click="activeTab = 'decisions'"
        >
          <Compass :size="14" />
          <span>どれを使う？</span>
          <span class="tab-count">{{ cheatsheet.decisions.length }}</span>
        </button>

        <button
          id="tab-cheatsheet-deprecations"
          type="button"
          role="tab"
          :aria-selected="activeTab === 'deprecations'"
          :class="['sheet-tab', { 'sheet-tab-active': activeTab === 'deprecations' }]"
          @click="activeTab = 'deprecations'"
        >
          <AlertTriangle :size="14" />
          <span>廃止・アンチパターン</span>
          <span class="tab-count tab-count-warn">{{ filteredDeprecations.length }}</span>
        </button>
      </div>
    </header>

    <!-- Tab 1: Scannable 1-Command-Per-Row List -->
    <section v-if="activeTab === 'commands'" class="tab-panel">
      <div class="clarity-strip surface-card">
        <p class="clarity-text">
          <strong>全部覚える必要はありません：</strong>まずは「基本（{{ coreCommandCount }}件）」だけ押さえ、残りは必要な場面で引けば十分です。
        </p>
        <button
          id="cheatsheet-core-only"
          type="button"
          :class="['ap-pill', { 'ap-pill-active': coreOnly }]"
          @click="coreOnly = !coreOnly"
        >
          {{ coreOnly ? 'すべて表示に戻す' : `基本だけ表示 (${coreCommandCount})` }}
        </button>
      </div>

      <div class="stage-strip" role="group" aria-label="開発フロー順の絞り込み">
        <button
          v-for="(label, key) in stageLabels"
          :key="key"
          type="button"
          :class="['ap-pill', { 'ap-pill-active': selectedStage === key }]"
          @click="selectedStage = key as CommandLifecycleStage | 'all'"
        >
          {{ label }}
        </button>
      </div>

      <div class="cmd-list surface-card">
        <article v-for="cmd in filteredCommands" :key="cmd.id" class="cmd-row">
          <div class="cmd-col-left">
            <code class="cmd-pill">{{ cmd.command }}</code>
            <CopyButton
              :text="cmd.command"
              label="コピー"
              copied-label="済"
              variant="secondary"
              size="sm"
            />
          </div>

          <div class="cmd-col-main">
            <div class="cmd-when-row">
              <span :class="['freq-tag', `freq-${cmd.frequency}`]">
                {{ frequencyLabels[cmd.frequency] }}
              </span>
              <span class="stage-tag">{{ stageLabels[cmd.stage] }}</span>
              <span class="cmd-when">{{ cmd.whenToUse }}</span>
            </div>
            <p class="cmd-effect">{{ cmd.effect }}</p>
            <p v-if="cmd.note" class="cmd-note">{{ cmd.note }}</p>
          </div>

          <div class="cmd-col-right">
            <router-link
              v-if="cmd.relatedPromptId"
              :to="`/${platform}/prompts/${cmd.relatedPromptId}`"
              class="prompt-link"
            >
              <span>プロンプト</span>
              <ArrowRight :size="12" />
            </router-link>
            <a
              :href="cmd.citation.url"
              target="_blank"
              rel="noopener noreferrer"
              class="cite-link"
              :title="`${cmd.citation.title} — § ${cmd.citation.section}`"
            >
              <span>{{ cmd.citation.title }}</span>
              <ExternalLink :size="11" />
            </a>
          </div>
        </article>

        <div v-if="filteredCommands.length === 0" class="empty-box">
          条件に一致するコマンドがありません。
        </div>
      </div>
    </section>

    <!-- Tab 2: Config Files + Visual Folder Tree -->
    <section v-else-if="activeTab === 'files'" class="tab-panel">
      <div class="clarity-strip surface-card">
        <p class="clarity-text">
          <strong>全部揃える必要はありません：</strong>最初は
          <code class="ap-code-inline">{{ platform === 'claude' ? 'CLAUDE.md' : 'AGENTS.md' }}</code>
          1ファイルだけで開始 OK。他はプロジェクトが育ってから必要な分だけ追加します。
        </p>
      </div>

      <div class="tree-card">
        <div class="tree-head">
          <FolderTree :size="14" />
          <span>リポジトリ内の配置イメージ（{{ platform === 'claude' ? '.claude/' : '.agents/' }}）</span>
        </div>
        <pre class="tree-pre"><code>{{ folderTreePreview }}</code></pre>
      </div>

      <div class="file-grid">
        <article v-for="file in filteredFiles" :key="file.id" class="file-card surface-card">
          <div class="file-top">
            <code class="file-path">{{ file.path }}</code>
            <div class="file-badges">
              <span :class="['timing-tag', `timing-${file.adoptionTiming}`]">
                {{ adoptionTimingLabels[file.adoptionTiming] }}
              </span>
              <span class="ap-badge">{{ file.scope }}</span>
            </div>
          </div>
          <p class="file-role">{{ file.role }}</p>
          <div class="file-meta">
            <span><strong>読込条件:</strong> {{ file.activationRule }}</span>
            <span v-if="file.sizeOrLimit" class="file-limit">
              <strong>目安/上限:</strong> {{ file.sizeOrLimit }}
            </span>
          </div>
          <div class="card-foot">
            <a
              :href="file.citation.url"
              target="_blank"
              rel="noopener noreferrer"
              class="cite-link"
            >
              <span>{{ file.citation.title }} › {{ file.citation.section }}</span>
              <ExternalLink :size="11" />
            </a>
            <router-link
              v-if="file.relatedPromptId"
              :to="`/${platform}/prompts/${file.relatedPromptId}`"
              class="prompt-link"
            >
              <span>テンプレートを開く</span>
              <ArrowRight :size="12" />
            </router-link>
          </div>
        </article>
      </div>
    </section>

    <!-- Tab 3: Decision Guide -->
    <section v-else-if="activeTab === 'decisions'" class="tab-panel">
      <div class="decision-grid">
        <article v-for="row in cheatsheet.decisions" :key="row.id" class="decision-card surface-card">
          <div class="decision-q">Q. {{ row.situation }}</div>
          <div class="decision-a">{{ row.recommendedAction }}</div>
          <p class="decision-why">{{ row.why }}</p>
          <div class="card-foot">
            <a
              :href="row.citation.url"
              target="_blank"
              rel="noopener noreferrer"
              class="cite-link"
            >
              <span>{{ row.citation.title }}</span>
              <ExternalLink :size="11" />
            </a>
            <router-link
              v-if="row.relatedPromptId"
              :to="`/${platform}/prompts/${row.relatedPromptId}`"
              class="prompt-link"
            >
              <span>プロンプトを開く</span>
              <ArrowRight :size="12" />
            </router-link>
          </div>
        </article>
      </div>
    </section>

    <!-- Tab 4: Deprecations & 2026 Harness Anti-Patterns -->
    <section v-else class="tab-panel">
      <div class="dep-list">
        <article v-for="dep in filteredDeprecations" :key="dep.id" class="dep-card">
          <div class="dep-head">
            <AlertTriangle :size="16" class="dep-icon" />
            <span class="ap-badge">
              {{ dep.kind === 'anti-pattern' ? '2026 アンチパターン' : '廃止・非推奨' }}
            </span>
            <h2>{{ dep.deprecatedItem }}</h2>
            <span class="ap-badge ap-badge-warning">{{ dep.status }}</span>
          </div>
          <p class="dep-replace"><strong>現在の推奨代替：</strong>{{ dep.replacement }}</p>
          <a
            :href="dep.citation.url"
            target="_blank"
            rel="noopener noreferrer"
            class="cite-link"
          >
            <span>{{ dep.citation.title }} › {{ dep.citation.section }} ({{ dep.citation.verifiedAt }})</span>
            <ExternalLink :size="12" />
          </a>
        </article>
        <div v-if="filteredDeprecations.length === 0" class="empty-box surface-card">
          条件に一致する項目がありません。
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cheatsheet-page {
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
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--accent-text);
  display: block;
}

.page-title {
  font-size: clamp(1.35rem, 2.3vw, 1.75rem);
}

.search-wrap {
  position: relative;
  width: min(350px, 100%);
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

.sheet-tabs {
  display: flex;
  gap: 6px;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 10px;
  flex-wrap: wrap;
}

.sheet-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--ease-fast);
}

.sheet-tab:hover {
  border-color: var(--border-strong);
  color: var(--text-primary);
}

.sheet-tab-active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--text-inverse);
}

.sheet-tab-active:hover {
  background: var(--accent-hover);
  border-color: var(--accent-hover);
  color: var(--text-inverse);
}

.tab-count {
  font-family: var(--font-mono);
  font-size: 0.71rem;
  padding: 1px 6px;
  border-radius: var(--radius-full);
  background: rgba(0, 0, 0, 0.08);
}

.sheet-tab-active .tab-count {
  background: rgba(255, 255, 255, 0.22);
}

.tab-count-warn {
  background: var(--warning-soft);
  color: var(--warning);
}

.sheet-tab-active .tab-count-warn {
  background: rgba(255, 255, 255, 0.22);
  color: var(--text-inverse);
}

.tab-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.clarity-strip {
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  background: var(--bg-page);
}

.clarity-text {
  font-size: 0.81rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

.clarity-text strong {
  color: var(--text-primary);
}

.stage-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* Crisp 1-Command-Per-Row List */
.cmd-list {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.cmd-row {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr) 190px;
  gap: 16px;
  align-items: start;
  padding: 13px 16px;
  border-bottom: 1px solid var(--border-subtle);
}

.cmd-row:last-child {
  border-bottom: none;
}

.cmd-col-left {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.cmd-pill {
  font-family: var(--font-mono);
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--text-primary);
  padding: 3px 8px;
  border-radius: var(--radius-xs);
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  overflow-wrap: anywhere;
}

.cmd-col-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.cmd-when-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.freq-tag {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: var(--radius-full);
  white-space: nowrap;
}

.freq-core {
  background: var(--success-soft);
  color: var(--success);
  border: 1px solid var(--success-border);
}

.freq-situational {
  background: var(--bg-subtle);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
}

.freq-emergency {
  background: var(--warning-soft);
  color: var(--warning);
  border: 1px solid var(--warning-border);
}

.stage-tag {
  font-size: 0.69rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: var(--radius-full);
  background: var(--accent-soft);
  color: var(--accent-text);
}

.cmd-when {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary);
}

.cmd-effect {
  font-size: 0.81rem;
  color: var(--text-secondary);
}

.cmd-note {
  font-size: 0.76rem;
  color: var(--text-muted);
}

.cmd-col-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  text-align: right;
  min-width: 0;
}

.file-grid,
.decision-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.file-card,
.decision-card {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
}

.file-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.file-badges {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.timing-tag {
  font-size: 0.69rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  white-space: nowrap;
}

.timing-start-here {
  background: var(--success-soft);
  color: var(--success);
  border: 1px solid var(--success-border);
}

.timing-grow-later {
  background: var(--info-soft);
  color: var(--info);
  border: 1px solid var(--info-border);
}

.timing-strict-only {
  background: var(--warning-soft);
  color: var(--warning);
  border: 1px solid var(--warning-border);
}

.file-path {
  font-family: var(--font-mono);
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--text-primary);
  padding: 3px 8px;
  border-radius: var(--radius-xs);
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
}

.file-role,
.decision-why {
  font-size: 0.83rem;
  color: var(--text-secondary);
  line-height: 1.58;
  flex: 1;
}

.file-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 0.78rem;
  color: var(--text-secondary);
  padding: 8px 10px;
  background: var(--bg-page);
  border-radius: var(--radius-sm);
}

.file-limit {
  color: var(--warning);
}

.card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border-subtle);
  flex-wrap: wrap;
}

.cite-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.74rem;
  color: var(--text-muted);
}

.cite-link:hover {
  color: var(--accent-text);
  text-decoration: underline;
}

.prompt-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--accent-text);
}

.prompt-link:hover {
  text-decoration: underline;
}

.tree-card {
  background: var(--bg-code);
  color: var(--text-code);
  border-radius: var(--radius-lg);
  padding: 15px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tree-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 0.76rem;
  font-weight: 600;
  color: #9ba5b5;
}

.tree-pre {
  margin: 0;
  font-size: 0.81rem;
  line-height: 1.62;
  overflow-x: auto;
}

.decision-q {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--accent-text);
}

.decision-a {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--text-primary);
}

.dep-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dep-card {
  padding: 16px 18px;
  border-radius: var(--radius-md);
  background: var(--warning-soft);
  border: 1px solid var(--warning-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dep-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dep-head h2 {
  font-size: 0.96rem;
}

.dep-icon {
  color: var(--warning);
}

.dep-replace {
  font-size: 0.86rem;
  color: var(--text-primary);
}

.empty-box {
  padding: 28px;
  text-align: center;
  color: var(--text-muted);
}

@media (max-width: 900px) {
  .cmd-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .cmd-col-right {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    text-align: left;
  }

  .file-grid,
  .decision-grid {
    grid-template-columns: 1fr;
  }

  .search-wrap {
    width: 100%;
  }
}
</style>
