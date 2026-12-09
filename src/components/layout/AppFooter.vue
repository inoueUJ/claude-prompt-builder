<script setup lang="ts">
import { ExternalLink } from 'lucide-vue-next'
import { VERIFIED_DATE } from '@/data/platforms'
</script>

<template>
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-left">
        <span class="footer-brand">Agentic Playbook</span>
        <span class="footer-meta">
          公式ドキュメント一次情報ベース（最終確認: {{ VERIFIED_DATE }}） · 完全ステートレス設計
        </span>
      </div>
      <div class="footer-links">
        <a
          href="https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices"
          target="_blank"
          rel="noopener noreferrer"
          class="footer-link"
        >
          <span>Claude 公式ドキュメント</span>
          <ExternalLink :size="12" />
        </a>
        <a
          href="https://code.claude.com/docs/en/best-practices"
          target="_blank"
          rel="noopener noreferrer"
          class="footer-link"
        >
          <span>Claude Code 公式</span>
          <ExternalLink :size="12" />
        </a>
        <a
          href="https://antigravity.google/docs/learn/prompting/"
          target="_blank"
          rel="noopener noreferrer"
          class="footer-link"
        >
          <span>Antigravity (AGY) 公式</span>
          <ExternalLink :size="12" />
        </a>
        <router-link to="/compare" class="footer-link">比較ガイド</router-link>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  border-top: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  margin-top: auto;
}

.footer-inner {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 18px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.footer-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.footer-brand {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-primary);
}

.footer-meta {
  font-size: 0.76rem;
  color: var(--text-muted);
}

.footer-links {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.footer-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.footer-link:hover {
  color: var(--accent-text);
  text-decoration: underline;
}

@media (max-width: 768px) {
  .footer-inner {
    padding: 16px;
  }
}
</style>
