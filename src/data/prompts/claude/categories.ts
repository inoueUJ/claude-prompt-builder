import type { PromptCategory } from '@/types/prompt'

export const claudeCategories: PromptCategory[] = [
  {
    id: 'review-spec',
    platform: 'claude',
    label: '仕様壁打ち・敵対レビュー',
    description: 'SPEC.md インタビュー設計、設計書・コードの批判的レビュー',
    order: 1,
  },
  {
    id: 'claude-code',
    platform: 'claude',
    label: 'Claude Code 実装・運用',
    description: '検証ループ付き自律実装、再現テスト駆動デバッグ、セッション引き継ぎ',
    order: 2,
  },
  {
    id: 'assets',
    platform: 'claude',
    label: 'CLAUDE.md・Skills 資産化',
    description: 'CLAUDE.md 作成・スリム化、再利用 SKILL.md 設計',
    order: 3,
  },
  {
    id: 'business-analysis',
    platform: 'claude',
    label: '長文分析・業務文書',
    description: 'Long Context 根拠引用分析、要件定義書・事業企画ドラフト',
    order: 4,
  },
  {
    id: 'structured-system',
    platform: 'claude',
    label: '構造化抽出・System設計',
    description: 'Few-shot 厳密抽出・分類、System Prompt 設計',
    order: 5,
  },
]
