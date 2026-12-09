<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Info } from 'lucide-vue-next'
import type { PromptEvaluationResult } from '@/types/evaluation'

interface Props {
  evaluation: PromptEvaluationResult
}

const props = defineProps<Props>()

const hasWarn = computed(() => props.evaluation.checks.some((c) => c.severity === 'warn'))
const isOpen = ref(false)

watch(
  hasWarn,
  (warn) => {
    if (warn) isOpen.value = true
  },
  { immediate: true },
)
</script>

<template>
  <section class="quality-panel" aria-label="品質診断">
    <button
      type="button"
      class="quality-summary-btn"
      :aria-expanded="isOpen"
      @click="isOpen = !isOpen"
    >
      <div class="quality-left">
        <span :class="['grade-pill', `grade-${evaluation.grade.toLowerCase()}`]">
          Rank {{ evaluation.grade }}
        </span>
        <span class="quality-score">{{ evaluation.score }} / 100</span>
        <span class="quality-short-msg">{{ evaluation.summary }}</span>
      </div>
      <span class="toggle-hint">
        <span>{{ isOpen ? '閉じる' : '詳細' }}</span>
        <ChevronUp v-if="isOpen" :size="14" />
        <ChevronDown v-else :size="14" />
      </span>
    </button>

    <div class="progress-track" role="progressbar" :aria-valuenow="evaluation.score" aria-valuemin="0" aria-valuemax="100">
      <div
        :class="['progress-fill', `fill-${evaluation.grade.toLowerCase()}`]"
        :style="{ width: `${evaluation.score}%` }"
      />
    </div>

    <ul v-if="isOpen && evaluation.checks.length" class="check-list">
      <li v-for="item in evaluation.checks" :key="item.id" :class="['check-item', `check-${item.severity}`]">
        <CheckCircle2 v-if="item.severity === 'pass'" :size="14" class="item-icon" />
        <AlertTriangle v-else-if="item.severity === 'warn'" :size="14" class="item-icon" />
        <Info v-else :size="14" class="item-icon" />
        <div class="item-body">
          <div class="item-title">{{ item.title }}</div>
          <div class="item-detail">{{ item.detail }}</div>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.quality-panel {
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 10px 12px;
  background: var(--bg-page);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quality-summary-btn {
  width: 100%;
  border: none;
  background: transparent;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  cursor: pointer;
}

.quality-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
}

.grade-pill {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  flex-shrink: 0;
}

.grade-a {
  background: var(--success-soft);
  color: var(--success);
  border: 1px solid var(--success-border);
}

.grade-b {
  background: var(--info-soft);
  color: var(--info);
  border: 1px solid var(--info-border);
}

.grade-c {
  background: var(--warning-soft);
  color: var(--warning);
  border: 1px solid var(--warning-border);
}

.quality-score {
  font-family: var(--font-mono);
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--text-primary);
  flex-shrink: 0;
}

.quality-short-msg {
  font-size: 0.79rem;
  color: var(--text-secondary);
}

.toggle-hint {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--text-muted);
  white-space: nowrap;
}

.progress-track {
  width: 100%;
  height: 5px;
  background: var(--bg-muted);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width var(--ease-normal);
}

.fill-a {
  background: var(--success);
}

.fill-b {
  background: var(--info);
}

.fill-c {
  background: var(--warning);
}

.check-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 4px;
}

.check-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--radius-sm);
  font-size: 0.78rem;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
}

.check-pass .item-icon {
  color: var(--success);
}

.check-warn {
  background: var(--warning-soft);
  border-color: var(--warning-border);
}

.check-warn .item-icon {
  color: var(--warning);
}

.check-tip .item-icon {
  color: var(--info);
}

.item-icon {
  margin-top: 2px;
  flex-shrink: 0;
}

.item-body {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.item-title {
  font-weight: 600;
  color: var(--text-primary);
}

.item-detail {
  font-size: 0.75rem;
  color: var(--text-secondary);
}
</style>
