import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ProvenanceKind } from '@/types/citation'
import type { OutputArtifactKind, PlatformId } from '@/types/prompt'

/**
 * 完全ステートレス（localStorage 不使用）のワークスペース状態ストア。
 * 検索・フィルタはURLクエリとも同期し、リロード時は常にクリーンな初期状態から開始します。
 */
export const useWorkspaceStore = defineStore('workspace', () => {
  const activePlatform = ref<PlatformId | null>(null)
  const searchQuery = ref('')
  const selectedCategoryId = ref<string>('all')
  const selectedArtifactKind = ref<OutputArtifactKind | 'all'>('all')
  const selectedProvenance = ref<ProvenanceKind | 'all'>('all')

  const setActivePlatform = (platform: PlatformId | null) => {
    if (activePlatform.value !== platform) {
      activePlatform.value = platform
      selectedCategoryId.value = 'all'
    }
  }

  const resetCatalogFilters = () => {
    searchQuery.value = ''
    selectedCategoryId.value = 'all'
    selectedArtifactKind.value = 'all'
    selectedProvenance.value = 'all'
  }

  return {
    activePlatform,
    searchQuery,
    selectedCategoryId,
    selectedArtifactKind,
    selectedProvenance,
    setActivePlatform,
    resetCatalogFilters,
  }
})
