import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { LEGACY_ROUTE_REDIRECTS } from '@/data/legacyRedirects'

const legacyRoutes: RouteRecordRaw[] = LEGACY_ROUTE_REDIRECTS.map((entry, idx) => ({
  path: entry.from,
  name: `legacy-redirect-${idx}`,
  redirect: entry.to,
}))

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'landing',
    component: () => import('@/views/LandingView.vue'),
    meta: {
      title: 'Agentic Playbook — Claude & Antigravity (AGY) 実践プレイブック＆プロンプト集',
    },
  },
  {
    path: '/:platform(claude|agy)',
    redirect: (to) => `/${to.params.platform}/playbook`,
  },
  {
    path: '/:platform(claude|agy)/playbook',
    name: 'playbook',
    component: () => import('@/views/PlaybookView.vue'),
    meta: {
      title: '0→1 / 1→N ワークフロー案内 — Agentic Playbook',
      section: 'playbook',
    },
  },
  {
    path: '/:platform(claude|agy)/cheatsheet',
    name: 'cheatsheet',
    component: () => import('@/views/CheatsheetView.vue'),
    meta: {
      title: 'コマンド＆ファイル早見表 — Agentic Playbook',
      section: 'cheatsheet',
    },
  },
  {
    path: '/:platform(claude|agy)/prompts',
    name: 'prompts',
    component: () => import('@/views/PromptCatalogView.vue'),
    meta: {
      title: '実践プロンプト集 — Agentic Playbook',
      section: 'prompts',
    },
  },
  {
    path: '/:platform(claude|agy)/prompts/:id',
    name: 'builder',
    component: () => import('@/views/PromptBuilderView.vue'),
    meta: {
      title: 'プロンプトビルダー — Agentic Playbook',
      section: 'prompts',
    },
  },
  {
    path: '/compare',
    name: 'compare',
    component: () => import('@/views/CompareGuideView.vue'),
    meta: {
      title: 'Claude vs AGY 比較＆設計思想ガイド — Agentic Playbook',
      section: 'compare',
    },
  },
  ...legacyRoutes,
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: {
      title: 'ページが見つかりません — Agentic Playbook',
    },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

router.afterEach((to) => {
  if (typeof document !== 'undefined' && typeof to.meta?.title === 'string') {
    document.title = to.meta.title
  }
})

export default router
