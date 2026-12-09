<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { isValidPlatform } from '@/data/registry'
import { useWorkspaceStore } from '@/stores/workspaceStore'

const route = useRoute()
const workspaceStore = useWorkspaceStore()

const activePlatform = computed(() => {
  const p = route.params.platform
  return isValidPlatform(p) ? p : null
})

watch(
  activePlatform,
  (platform) => {
    workspaceStore.setActivePlatform(platform)
  },
  { immediate: true },
)
</script>

<template>
  <div class="app-shell" :data-platform="activePlatform ?? undefined">
    <AppHeader />
    <main class="app-main">
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-page);
  transition: background-color var(--ease-normal);
}

.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}
</style>
