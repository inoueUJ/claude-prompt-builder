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
import type { CommandLifecycleStage } from '@/types/cheatsheet'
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

watch(platform, () => {
  query.value = ''
  selectedStage.value = 'all'
})

const stageLabels: Record<CommandLifecycleStage | 'all', string> = {
  all: 'すべて',
  setup: '初期セットアップ',
  plan: '設計・計画',
  execute: '実装・並列',
  verify: '検証・出荷',
  session: 'セッション・資産化',
}

const filteredCommands = computed(() => {
  const q = query.value.trim().toLowerCase()
  return cheatsheet.value.commands.filter((item) => {
    if (selectedStage.value !== 'all' && item.stage !== selectedStage.value) return false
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
├── AGENTS.md (or GEMINI.md)      # 常時有効のプロジェクト全体ルール
└── .agents/
    ├── rules/*.md                # trigger: always_on / glob / model_decision / manual
    ├── skills/<name>/SKILL.md    # 再利用手順（500行未満・Negative triggers推奨）
    ├── agents/<name>.md          # カスタムサブエージェント（tools/model/sandbox）
    └── hooks.json                # PreToolUse / PostToolUse の確定的ガードレール`
})
</script>

<template>
  <div class="cheatsheet-page page-shell">
    <!-- Compact Header + Tabs -->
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
            placeholder="キーワード検索（例: /init, /browser, SKILL.md）"
          />
        </div>
      </div>

      <!-- 4 Clean Section Tabs -->
      <div class="sheet-tabs" role="tablist" aria-label="早見表カテゴリ">
        <button
          id="tab-cheatsheet-commands"
          type="button"
          role="tab"
          :aria-selected="activeTab === 'commands'"
          :class="['sheet-tab', { 'sheet-tab-active': activeTab === 'commands' }]"
          @click="activeTab = 'commands'"
        >
          <Terminal :size="15" />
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
          <FolderTree :size="15" />
          <span>.md ファイル配置図</span>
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
          <Compass :size="15" />
          <span>状況別「どれを使う？」</span>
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
          <AlertTriangle :size="15" />
          <span>廃止・移行注意</span>
          <span class="tab-count tab-count-warn">{{ cheatsheet.deprecations.length }}</span>
        </button>
      </div>
    </header>

    <!-- Tab 1: Commands -->
    <section v-if="activeTab === 'commands'" class="tab-panel">
      <div class="stage-strip" role="group" aria-label="フェーズ絞り込み">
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

      <div class="cmd-grid">
        <article v-for="cmd in filteredCommands" :key="cmd.id" class="cmd-card surface-card">
          <div class="cmd-card-top">
            <code class="cmd-title">{{ cmd.command }}</code>
            <CopyButton
              :text="cmd.command.split(' ・ ')[0].trim()"
              label="コピー"
              copied-label="済"
              variant="secondary"
              size="sm"
            />
          </div>
          <div class="cmd-when">
            <span class="ap-badge ap-badge-accent">{{ stageLabels[cmd.stage] }}</span>
            <span>{{ cmd.whenToUse }}</span>
          </div>
          <p class="cmd-effect">{{ cmd.effect }}</p>
          <p v-if="cmd.note" class="cmd-note">{{ cmd.note }}</p>
          <div class="cmd-foot">
            <a
              :href="cmd.citation.url"
              target="_blank"
              rel="noopener noreferrer"
              class="cite-link"
            >
              <span>§ {{ cmd.citation.section }} ({{ cmd.citation.verifiedAt }})</span>
              <ExternalLink :size="11" />
            </a>
            <router-link
              v-if="cmd.relatedPromptId"
              :to="`/${platform}/prompts/${cmd.relatedPromptId}`"
              class="prompt-link"
            >
              <span>関連プロンプト</span>
              <ArrowRight :size="12" />
            </router-link>
          </div>
        </article>

        <div v-if="filteredCommands.length === 0" class="empty-box surface-card">
          条件に一致するコマンドがありません。
        </div>
      </div>
    </section>

    <!-- Tab 2: Config Files + Visual Directory Tree -->
    <section v-else-if="activeTab === 'files'" class="tab-panel">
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
            <span class="ap-badge">{{ file.scope }}</span>
          </div>
          <p class="file-role">{{ file.role }}</p>
          <div class="file-meta">
            <span><strong>読込条件:</strong> {{ file.activationRule }}</span>
            <span v-if="file.sizeOrLimit" class="file-limit">
              <strong>目安/上限:</strong> {{ file.sizeOrLimit }}
            </span>
          </div>
          <div class="cmd-foot">
            <a
              :href="file.citation.url"
              target="_blank"
              rel="noopener noreferrer"
              class="cite-link"
            >
              <span>§ {{ file.citation.section }} ({{ file.citation.verifiedAt }})</span>
              <ExternalLink :size="11" />
            </a>
            <router-link
              v-if="file.relatedPromptId"
              :to="`/${platform}/prompts/${file.relatedPromptId}`"
              class="prompt-link"
            >
              <span>作成テンプレートを開く</span>
              <ArrowRight :size="12" />
            </router-link>
          </div>
        </article>
      </div>
    </section>

    <!-- Tab 3: Decision Matrix -->
    <section v-else-if="activeTab === 'decisions'" class="tab-panel">
      <div class="decision-grid">
        <article v-for="row in cheatsheet.decisions" :key="row.id" class="decision-card surface-card">
          <div class="decision-q">Q. {{ row.situation }}</div>
          <div class="decision-a">{{ row.recommendedAction }}</div>
          <p class="decision-why">{{ row.why }}</p>
          <div class="cmd-foot">
            <a
              :href="row.citation.url"
              target="_blank"
              rel="noopener noreferrer"
              class="cite-link"
            >
              <span>§ {{ row.citation.section }} ({{ row.citation.verifiedAt }})</span>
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

    <!-- Tab 4: Deprecations -->
    <section v-else class="tab-panel">
      <div class="dep-list">
        <article v-for="dep in cheatsheet.deprecations" :key="dep.id" class="dep-card">
          <div class="dep-head">
            <AlertTriangle :size="16" class="dep-icon" />
            <h2>{{ dep.deprecatedItem }}</h2>
            <span class="ap-badge ap-badge-warning">{{ dep.status }}</span>
          </div>
          <p class="dep-replace"><strong>現在の推奨移行先：</strong>{{ dep.replacement }}</p>
          <a
            :href="dep.citation.url"
            target="_blank"
            rel="noopener noreferrer"
            class="cite-link"
          >
            <span>{{ dep.citation.title }} — § {{ dep.citation.section }} ({{ dep.citation.verifiedAt }})</span>
            <ExternalLink :size="12" />
          </a>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cheatsheet-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.top-band {
  display: flex;
  flex-direction: column;
  gap: 14px;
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

.search-wrap {
  position: relative;
  width: min(360px, 100%);
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.search-input {
  padding-left: 36px;
  padding-top: 8px;
  padding-bottom: 8px;
  font-size: 0.85rem;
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
  gap: 7px;
  padding: 8px 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  font-size: 0.84rem;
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
  font-size: 0.72rem;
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
  gap: 16px;
}

.stage-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.cmd-grid,
.file-grid,
.decision-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.cmd-card,
.file-card,
.decision-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cmd-card-top,
.file-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.cmd-title,
.file-path {
  font-family: var(--font-mono);
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-primary);
  padding: 3px 8px;
  border-radius: var(--radius-xs);
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
}

.cmd-when {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-primary);
}

.cmd-effect,
.file-role,
.decision-why {
  font-size: 0.84rem;
  color: var(--text-secondary);
  line-height: 1.6;
  flex: 1;
}

.cmd-note {
  font-size: 0.79rem;
  color: var(--text-muted);
  padding: 7px 10px;
  background: var(--bg-page);
  border-radius: var(--radius-xs);
}

.cmd-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--border-subtle);
  flex-wrap: wrap;
}

.cite-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-mono);
  font-size: 0.73rem;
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
  font-size: 0.79rem;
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
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tree-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 0.78rem;
  font-weight: 600;
  color: #9ba5b5;
}

.tree-pre {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.65;
  overflow-x: auto;
}

.file-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.8rem;
  color: var(--text-secondary);
  padding: 8px 10px;
  background: var(--bg-page);
  border-radius: var(--radius-sm);
}

.file-limit {
  color: var(--warning);
}

.decision-q {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--accent-text);
}

.decision-a {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-primary);
}

.dep-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dep-card {
  padding: 18px 20px;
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
  font-size: 0.98rem;
}

.dep-icon {
  color: var(--warning);
}

.dep-replace {
  font-size: 0.88rem;
  color: var(--text-primary);
}

.empty-box {
  grid-column: 1 / -1;
  padding: 32px;
  text-align: center;
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .cmd-grid,
  .file-grid,
  .decision-grid {
    grid-template-columns: 1fr;
  }

  .search-wrap {
    width: 100%;
  }
}
</style>
