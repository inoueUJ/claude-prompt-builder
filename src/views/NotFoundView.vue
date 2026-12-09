<script setup lang="ts">
import { Compass } from 'lucide-vue-next'
</script>

<template>
  <div class="not-found page-shell">
    <div class="not-found-card surface-card">
      <span class="ap-badge ap-badge-mono">404 Not Found</span>
      <h1>ページが見つかりませんでした</h1>
      <p>指定されたURLは移動または存在しないパスです。以下のメニューから移動してください。</p>
      <div class="actions">
        <router-link to="/" class="ap-btn ap-btn-primary">
          <Compass :size="15" />
          <span>トップ（Claude / AGY 選択）へ</span>
        </router-link>
        <router-link to="/claude/playbook" class="ap-btn ap-btn-secondary">Claude 案内</router-link>
        <router-link to="/agy/playbook" class="ap-btn ap-btn-secondary">AGY 案内</router-link>
        <router-link to="/compare" class="ap-btn ap-btn-secondary">比較ガイド</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
}

.not-found-card {
  max-width: 560px;
  width: 100%;
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

.not-found-card h1 {
  font-size: 1.4rem;
}

.not-found-card p {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 6px;
}
</style>
