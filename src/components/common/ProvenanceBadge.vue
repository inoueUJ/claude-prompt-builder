<script setup lang="ts">
import { BookCheck, Sparkles } from 'lucide-vue-next'
import type { ProvenanceKind } from '@/types/citation'

interface Props {
  provenance: ProvenanceKind
}

defineProps<Props>()
</script>

<template>
  <span
    :class="[
      'ap-badge',
      provenance === 'official' ? 'ap-badge-success' : 'ap-badge-info',
    ]"
    :title="
      provenance === 'official'
        ? '公式ドキュメント・公式ブログのパターンに直拠'
        : '開発現場の人気実践パターンに公式プロンプト設計原則を適用'
    "
  >
    <BookCheck v-if="provenance === 'official'" :size="12" />
    <Sparkles v-else :size="12" />
    <span>{{
      provenance === 'official' ? 'Official Verified' : 'Popular × Official Principles'
    }}</span>
  </span>
</template>
