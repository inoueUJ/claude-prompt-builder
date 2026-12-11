<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown, ChevronUp, ExternalLink, ShieldCheck } from 'lucide-vue-next'
import type { OfficialCitation } from '@/types/citation'

interface Props {
  citations: OfficialCitation[]
  defaultOpen?: boolean
  heading?: string
}

const props = withDefaults(defineProps<Props>(), {
  defaultOpen: false,
  heading: '公式ドキュメント根拠',
})

const isOpen = ref(props.defaultOpen)
</script>

<template>
  <div class="citation-bar">
    <div class="citation-summary-row">
      <div class="citation-left">
        <ShieldCheck :size="14" class="citation-icon" />
        <span class="citation-label">{{ heading }}</span>
        <div class="citation-chips">
          <a
            v-for="(item, idx) in citations"
            :key="`${item.url}-${idx}`"
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="citation-chip"
            :title="`${item.title} — § ${item.section} (${item.verifiedAt})`"
          >
            <span>{{ item.title }}</span>
            <span class="chip-sep">›</span>
            <span class="chip-sec">{{ item.section }}</span>
            <ExternalLink :size="11" />
          </a>
        </div>
      </div>

      <button
        type="button"
        class="citation-toggle"
        :aria-expanded="isOpen"
        @click="isOpen = !isOpen"
      >
        <span>{{ isOpen ? '詳細を閉じる' : '担保内容・確認日' }}</span>
        <ChevronUp v-if="isOpen" :size="14" />
        <ChevronDown v-else :size="14" />
      </button>
    </div>

    <ul v-if="isOpen" class="citation-details">
      <li v-for="(item, idx) in citations" :key="`detail-${item.url}-${idx}`" class="detail-row">
        <div class="detail-top">
          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="detail-link"
          >
            <span>{{ item.title }}</span>
            <ExternalLink :size="12" />
          </a>
          <span class="detail-date">確認済 {{ item.verifiedAt }}</span>
        </div>
        <div class="detail-sec">§ {{ item.section }}</div>
        <p class="detail-claim">{{ item.claim }}</p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.citation-bar {
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 9px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.citation-summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.citation-left {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  min-width: 0;
  flex: 1;
}

.citation-icon {
  color: var(--success);
  flex-shrink: 0;
}

.citation-label {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-secondary);
  white-space: nowrap;
}

.citation-chips {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
  max-width: 100%;
}

.citation-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--accent-text);
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  transition: border-color var(--ease-fast);
}

.citation-chip > span:first-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.citation-chip > svg {
  flex-shrink: 0;
}

.citation-chip:hover {
  border-color: var(--accent);
}

.chip-sep {
  color: var(--text-muted);
  flex-shrink: 0;
}

.chip-sec {
  font-family: var(--font-mono);
  font-weight: 500;
  color: var(--text-secondary);
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.citation-toggle {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  border: none;
  background: transparent;
  padding: 3px 6px;
  border-radius: var(--radius-xs);
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  white-space: nowrap;
}

.citation-toggle:hover {
  color: var(--text-primary);
  background: var(--bg-muted);
}

.citation-details {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--border-default);
}

.detail-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.detail-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.detail-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--accent-text);
}

.detail-link:hover {
  text-decoration: underline;
}

.detail-date {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-muted);
}

.detail-sec {
  font-family: var(--font-mono);
  font-size: 0.73rem;
  color: var(--text-primary);
}

.detail-claim {
  font-size: 0.78rem;
  color: var(--text-secondary);
}
</style>
