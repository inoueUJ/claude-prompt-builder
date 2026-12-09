import type { PlatformId } from '@/types/prompt'

export interface PlatformMeta {
  id: PlatformId
  name: string
  shortName: string
  tagline: string
  description: string
  coreParadigm: string
  docsHomeUrl: string
  docsHomeLabel: string
  highlights: string[]
}

export const VERIFIED_DATE = '2026-12-08'

export const PLATFORMS: Record<PlatformId, PlatformMeta> = {
  claude: {
    id: 'claude',
    name: 'Claude / Claude Code',
    shortName: 'Claude',
    tagline: '構造化思考 × 検証ループで、設計・文章・実装の精度を極める',
    description:
      'Anthropic 公式ベストプラクティス（Claude 4.5〜5系・XML/Long Context・Adaptive Thinking）と Claude Code（/init・CLAUDE.md・Skills・Hooks・Subagents）を網羅。',
    coreParadigm: '明確な指示と構造分離 ＋ 非決定論（指示）と決定論（Hooks/Deny）の分離',
    docsHomeUrl: 'https://code.claude.com/docs/en/best-practices',
    docsHomeLabel: 'Claude Code 公式ドキュメント',
    highlights: [
      '/init・CLAUDE.md（200行未満）・.claude/rules/ のセットアップ順',
      'XMLタグ・Long Context（資料上部/指示末尾）・Few-shot 設計',
      '敵対レビュー・設計書レビュー・検証ループ付き自律実装',
    ],
  },
  agy: {
    id: 'agy',
    name: 'Antigravity (AGY)',
    shortName: 'AGY',
    tagline: 'Agent-first 開発で、計画・自律実行・実ブラウザ検証まで一気通貫',
    description:
      'Google Antigravity 公式ドキュメント（Goal/Scope/Constraints/Verification 4要素、Artifacts、/plan・/grill-me・/browser・/swarm・/learn、AGENTS.md・Skills）に準拠。',
    coreParadigm: 'Agent Loop（調査→計画→実行→実測検証）＋ Artifacts ベース非同期協働',
    docsHomeUrl: 'https://antigravity.google/docs/learn/prompting/',
    docsHomeLabel: 'Antigravity 公式ドキュメント',
    highlights: [
      'AGENTS.md / .agents/rules/（4種trigger）と SKILL.md 階層化',
      '/plan /grill-me・/goal・/boost・/browser・/swarm の使い分け',
      '末尾への実行可能 Verification 配置と /learn 資産化',
    ],
  },
}

export const PLATFORM_LIST: PlatformMeta[] = [PLATFORMS.claude, PLATFORMS.agy]
