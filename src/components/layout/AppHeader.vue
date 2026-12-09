<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BookOpen, Compass, FileCode2, GitCompareArrows, Terminal } from 'lucide-vue-next'
import { isValidPlatform } from '@/data/registry'
import type { PlatformId } from '@/types/prompt'

const route = useRoute()
const router = useRouter()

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
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <div class="header-left">
        <router-link id="nav-brand-home" to="/" class="brand-link">
          <span class="brand-mark" aria-hidden="true">
            <Compass :size="17" />
          </span>
          <span class="brand-name">Agentic Playbook</span>
        </router-link>

        <div class="platform-switch" role="group" aria-label="プラットフォーム切替">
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
    </div>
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
  padding: 9px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  flex-shrink: 0;
}

.brand-mark {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--accent);
  color: var(--text-inverse);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--ease-normal);
}

.brand-name {
  font-size: 0.94rem;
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
  gap: 6px;
  border: none;
  background: transparent;
  padding: 5px 11px;
  border-radius: 6px;
  font-size: 0.8rem;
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

.platform-btn-claude-active .dot,
.platform-btn-agy-active .dot {
  background: rgba(255, 255, 255, 0.9);
}

.platform-btn-claude-active:hover,
.platform-btn-agy-active:hover {
  color: var(--text-inverse);
}

.platform-btn-agy-active {
  background: var(--agy-accent);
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
  gap: 6px;
  padding: 6px 11px;
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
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

@media (max-width: 768px) {
  .header-inner {
    padding: 8px 14px;
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .header-left {
    justify-content: space-between;
  }

  .header-nav {
    justify-content: space-between;
    padding-top: 6px;
    border-top: 1px solid var(--border-subtle);
    gap: 2px;
  }

  .nav-item {
    flex: 1;
    justify-content: center;
    padding: 6px 6px;
    font-size: 0.75rem;
    gap: 4px;
  }
}
</style>
