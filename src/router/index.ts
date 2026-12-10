import { createRouter, createWebHistory } from 'vue-router'
import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'
import { LEGACY_ROUTE_REDIRECTS } from '@/data/legacyRedirects'
import { PLATFORMS } from '@/data/platforms'
import { getTemplateById, isValidPlatform } from '@/data/registry'

const SITE_NAME = 'Agentic Playbook'
const DEFAULT_DESCRIPTION =
  'Claude Code と Google Antigravity (AGY) の 0→1 新規立ち上げ・1→N 既存プロジェクト育成ワークフロー、コマンド＆.mdファイル早見表、敵対レビュー等の公式根拠付き実践プロンプト集＆ビルダー。'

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
      title: `${SITE_NAME} — Claude & Antigravity (AGY) 実践プレイブック＆プロンプト集`,
      description: DEFAULT_DESCRIPTION,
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
      title: `0→1 / 1→N ワークフロー案内 — ${SITE_NAME}`,
      section: 'playbook',
    },
  },
  {
    path: '/:platform(claude|agy)/cheatsheet',
    name: 'cheatsheet',
    component: () => import('@/views/CheatsheetView.vue'),
    meta: {
      title: `コマンド＆ファイル早見表 — ${SITE_NAME}`,
      section: 'cheatsheet',
    },
  },
  {
    path: '/:platform(claude|agy)/prompts',
    name: 'prompts',
    component: () => import('@/views/PromptCatalogView.vue'),
    meta: {
      title: `実践プロンプト集 — ${SITE_NAME}`,
      section: 'prompts',
    },
  },
  {
    path: '/:platform(claude|agy)/prompts/:id',
    name: 'builder',
    component: () => import('@/views/PromptBuilderView.vue'),
    meta: {
      title: `プロンプトビルダー — ${SITE_NAME}`,
      section: 'prompts',
    },
  },
  {
    path: '/compare',
    name: 'compare',
    component: () => import('@/views/CompareGuideView.vue'),
    meta: {
      title: `Claude vs AGY 比較＆設計思想ガイド — ${SITE_NAME}`,
      description:
        'Claude / Claude Code と Google Antigravity (AGY) の設計思想・セットアップ・.md資産化・検証ループの違いを公式一次ドキュメント根拠付きで比較。',
      section: 'compare',
    },
  },
  ...legacyRoutes,
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: {
      title: `ページが見つかりません — ${SITE_NAME}`,
      description: DEFAULT_DESCRIPTION,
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

function setMetaTag(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector)
  if (el) el.setAttribute('content', content)
}

function resolveRouteMeta(to: RouteLocationNormalized): {
  title: string
  description: string
  themeColor: string
} {
  const platformParam = to.params.platform
  const platform = isValidPlatform(platformParam) ? platformParam : null
  const themeColor =
    platform === 'claude' ? '#b84a27' : platform === 'agy' ? '#1d5bbf' : '#1a1d24'

  if (to.name === 'builder' && platform) {
    const tpl = getTemplateById(platform, String(to.params.id ?? ''))
    if (tpl) {
      return {
        title: `${tpl.shortTitle} (${PLATFORMS[platform].shortName}) — ${SITE_NAME}`,
        description: tpl.summary,
        themeColor,
      }
    }
  }

  if (platform) {
    const pName = PLATFORMS[platform].name
    if (to.name === 'playbook') {
      return {
        title: `${pName} 0→1 / 1→N ワークフロー案内 — ${SITE_NAME}`,
        description: `${pName} で新規プロジェクトを立ち上げる 0→1 手順と、既存プロジェクトを育てる 1→N 手順を公式ドキュメント根拠付きで案内。`,
        themeColor,
      }
    }
    if (to.name === 'cheatsheet') {
      return {
        title: `${pName} コマンド＆.md ファイル早見表 — ${SITE_NAME}`,
        description: `${pName} のスラッシュコマンド、設定ファイル配置図、状況別判断表、廃止・非推奨仕様と移行先の早見表。`,
        themeColor,
      }
    }
    if (to.name === 'prompts') {
      return {
        title: `${pName} 実践プロンプト集 — ${SITE_NAME}`,
        description: `${pName} 向けの実践プロンプト＆設定資産テンプレート一覧。即コピー＆カスタマイズ対応。`,
        themeColor,
      }
    }
  }

  return {
    title: typeof to.meta?.title === 'string' ? to.meta.title : SITE_NAME,
    description:
      typeof to.meta?.description === 'string' ? to.meta.description : DEFAULT_DESCRIPTION,
    themeColor,
  }
}

router.afterEach((to) => {
  if (typeof document === 'undefined') return
  const { title, description, themeColor } = resolveRouteMeta(to)
  document.title = title
  setMetaTag('meta[name="description"]', description)
  setMetaTag('meta[property="og:title"]', title)
  setMetaTag('meta[property="og:description"]', description)
  setMetaTag('meta[name="twitter:title"]', title)
  setMetaTag('meta[name="twitter:description"]', description)
  setMetaTag('meta[name="theme-color"]', themeColor)
})

export default router
