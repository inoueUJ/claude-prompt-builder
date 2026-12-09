import type { PromptCategory } from '@/types/prompt'

export const agyCategories: PromptCategory[] = [
  {
    id: 'planning-review',
    platform: 'agy',
    label: '設計計画・敵対レビュー',
    description: '/plan /grill-me 設計壁打ち、Implementation Plan・PR差分の批判的レビュー',
    order: 1,
  },
  {
    id: 'build-autonomous',
    platform: 'agy',
    label: '王道4要素実装・自律完遂',
    description: 'Goal/Scope/Constraints/Verification 実装、/goal 長期完遂、/swarm 並列',
    order: 2,
  },
  {
    id: 'debug-research',
    platform: 'agy',
    label: '調査・深層デバッグ',
    description: '読み取り専用調査（research）、/boost 難問デバッグ',
    order: 3,
  },
  {
    id: 'browser-verify',
    platform: 'agy',
    label: '実ブラウザ視覚検証',
    description: '/browser によるUI修正＋レスポンシブ・Console/Network実測検証',
    order: 4,
  },
  {
    id: 'assets-learn',
    platform: 'agy',
    label: 'Rules・Skills・/learn 資産化',
    description: 'AGENTS.md / .agents/rules/、SKILL.md 設計、/learn 知見還流',
    order: 5,
  },
]
