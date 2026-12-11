<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BookOpen, FileCode2, GitCompareArrows, Search, Terminal } from 'lucide-vue-next'
import CommandPalette from '@/components/common/CommandPalette.vue'
import { isValidPlatform } from '@/data/registry'
import type { PlatformId } from '@/types/prompt'

const route = useRoute()
const router = useRouter()
const paletteOpen = ref(false)

const isLanding = computed(() => route.name === 'landing')

const currentPlatform = computed<PlatformId | null>(() => {
  const param = route.params.platform
  return isValidPlatform(param) ? param : null
})

const currentSection = computed(() => (route.meta?.section as string | undefined) ?? '')

const switchPlatform = (target: PlatformId) => {
  if (currentPlatform.value === target) return
  if (currentSection.value === 'cheatsheet') {
    router.push(`/${target}/cheatsheet`)
  } else if (currentSection.value === 'prompts') {
    router.push(`/${target}/prompts`)
  } else {
    router.push(`/${target}/playbook`)
  }
}

const onGlobalKeydown = (e: KeyboardEvent) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    paletteOpen.value = !paletteOpen.value
  }
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <header class="site-header">
    <div :class="['header-inner', { 'header-inner-landing': isLanding }]">
      <div class="header-left">
        <router-link id="nav-brand-home" to="/" class="brand-link">
          <img
            src="/favicon.svg"
            alt=""
            width="28"
            height="28"
            class="brand-mark-img"
            aria-hidden="true"
          />
          <span class="brand-name">Agentic Playbook</span>
        </router-link>

        <!-- Hide duplicate switcher on Landing where Step 1 is the primary platform chooser -->
        <div
          v-if="!isLanding"
          class="platform-switch"
          role="group"
          aria-label="プラットフォーム切替"
        >
          <button
            id="switch-platform-claude"
            type="button"
            :class="[
              'platform-btn',
              currentPlatform === 'claude' ? 'platform-btn-claude-active' : '',
            ]"
            @click="switchPlatform('claude')"
          >
            <span class="dot dot-claude" aria-hidden="true" />
            <span>Claude</span>
          </button>
          <button
            id="switch-platform-agy"
            type="button"
            :class="[
              'platform-btn',
              currentPlatform === 'agy' ? 'platform-btn-agy-active' : '',
            ]"
            @click="switchPlatform('agy')"
          >
            <span class="dot dot-agy" aria-hidden="true" />
            <span>AGY</span>
          </button>
        </div>
      </div>

      <div class="header-right">
        <nav class="header-nav" aria-label="メインナビゲーション">
          <template v-if="currentPlatform">
            <router-link
              id="nav-playbook"
              :to="`/${currentPlatform}/playbook`"
              :class="['nav-item', { 'nav-item-active': currentSection === 'playbook' }]"
            >
              <BookOpen :size="14" />
              <span>ワークフロー</span>
            </router-link>
            <router-link
              id="nav-cheatsheet"
              :to="`/${currentPlatform}/cheatsheet`"
              :class="['nav-item', { 'nav-item-active': currentSection === 'cheatsheet' }]"
            >
              <Terminal :size="14" />
              <span>早見表</span>
            </router-link>
            <router-link
              id="nav-prompts"
              :to="`/${currentPlatform}/prompts`"
              :class="['nav-item', { 'nav-item-active': currentSection === 'prompts' }]"
            >
              <FileCode2 :size="14" />
              <span>プロンプト集</span>
            </router-link>
          </template>

          <router-link
            id="nav-compare"
            to="/compare"
            :class="['nav-item', { 'nav-item-active': currentSection === 'compare' }]"
          >
            <GitCompareArrows :size="14" />
            <span>比較</span>
          </router-link>
        </nav>

        <button
          id="open-command-palette"
          type="button"
          class="search-trigger"
          aria-label="クイック検索を開く (Cmd+K)"
          @click="paletteOpen = true"
        >
          <Search :size="14" />
          <span class="search-trigger-text">検索</span>
          <kbd class="search-kbd">⌘K</kbd>
        </button>
      </div>
    </div>

    <CommandPalette :open="paletteOpen" @close="paletteOpen = false" />
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: color-mix(in srgb, var(--bg-surface) 94%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border-subtle);
}

.header-inner {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 8px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.brand-mark-img {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  display: block;
  flex-shrink: 0;
}

.brand-name {
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.platform-switch {
  display: inline-flex;
  padding: 3px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 9px;
  gap: 2px;
}

.platform-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: none;
  background: transparent;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--ease-fast);
}

.platform-btn:hover {
  color: var(--text-primary);
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.dot-claude {
  background: var(--claude-accent);
}

.dot-agy {
  background: var(--agy-accent);
}

.platform-btn-claude-active {
  background: var(--claude-accent);
  color: var(--text-inverse);
}

.platform-btn-agy-active {
  background: var(--agy-accent);
  color: var(--text-inverse);
}

.platform-btn-claude-active .dot,
.platform-btn-agy-active .dot {
  background: rgba(255, 255, 255, 0.9);
}

.platform-btn-claude-active:hover,
.platform-btn-agy-active:hover {
  color: var(--text-inverse);
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 2px;
}

.nav-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
  transition: all var(--ease-fast);
}

.nav-item:hover {
  background: var(--bg-subtle);
  color: var(--text-primary);
}

.nav-item-active {
  background: var(--accent-soft);
  color: var(--accent-text);
}

.search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-default);
  background: var(--bg-page);
  color: var(--text-secondary);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--ease-fast);
}

.search-trigger:hover {
  border-color: var(--border-strong);
  color: var(--text-primary);
  background: var(--bg-surface);
}

.search-kbd {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .header-inner {
    padding: 8px 14px;
    flex-wrap: wrap;
    gap: 8px;
  }

  .header-inner-landing {
    flex-wrap: nowrap;
  }

  .header-inner:not(.header-inner-landing) .header-left {
    width: 100%;
    justify-content: space-between;
  }

  .header-inner:not(.header-inner-landing) .header-right {
    width: 100%;
    min-width: 0;
    justify-content: space-between;
    padding-top: 6px;
    border-top: 1px solid var(--border-subtle);
    gap: 6px;
  }

  .header-inner:not(.header-inner-landing) .header-nav {
    flex: 1;
    min-width: 0;
    justify-content: space-between;
    overflow-x: auto;
  }

  .nav-item {
    padding: 5px 6px;
    font-size: 0.74rem;
    gap: 4px;
  }

  .search-trigger-text,
  .search-kbd {
    display: none;
  }

  .search-trigger {
    padding: 6px 8px;
    flex-shrink: 0;
  }
}

@media (max-width: 480px) {
  .header-inner {
    padding: 8px 12px;
  }

  .nav-item {
    padding: 5px 5px;
    font-size: 0.73rem;
  }

  .nav-item svg {
    display: none;
  }
}
</style>
