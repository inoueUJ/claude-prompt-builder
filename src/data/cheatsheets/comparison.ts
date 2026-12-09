import type { ComparisonRow } from '@/types/cheatsheet'
import { VERIFIED_DATE } from '@/data/platforms'

export const PLATFORM_COMPARISON_ROWS: ComparisonRow[] = [
  {
    id: 'cmp-paradigm',
    dimension: '基本パラダイム',
    claude:
      '明確・直接的な指示と構造分離（XML等）で推論・生成品質を最大化。Claude Code では成果＋検証手段＋決定論的ガードレールで自律実行。',
    agy:
      'エディタ・ターミナル・ブラウザを横断する Agent-first Loop（調査→計画→ツール実行→実測検証→自己修復）＋ Artifacts 協働。',
    citations: [
      {
        title: 'Prompting best practices',
        url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices',
        section: 'General principles',
        claim: 'Be clear and direct・背景(Why)共有・XML構造分離のコア原則。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'How AI agents work | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/how-agents-work/',
        section: 'The agent loop',
        claim: 'Inspect → Plan → Call tools → Read result → Iterate の自律ループ。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'cmp-init',
    dimension: '0→1 初期セットアップの最初の一手',
    claude:
      '仕様インタビューで SPEC.md 作成 → /init（または CLAUDE_CODE_NEW_INIT=1）で CLAUDE.md 生成 → 200行未満にスリム化 → /context all で確認。',
    agy:
      'Project 作成（agy --new-project）・権限設定 → AGENTS.md / .agents/rules/ 配置 → /plan /grill-me で Implementation Plan 承認。',
    citations: [
      {
        title: 'How Claude remembers your project',
        url: 'https://code.claude.com/docs/en/memory',
        section: 'Set up a project CLAUDE.md',
        claim: '/init と CLAUDE_CODE_NEW_INIT=1 による初期セットアップ。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Prompting and instructions | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/prompting/',
        section: 'Layer your instructions',
        claim: 'AGENTS.md / .agents/rules/ の階層配置と Turn prompt 分離。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'cmp-rules-files',
    dimension: '常設ルール＆条件付きルール',
    claude:
      'CLAUDE.md（常時・200行未満）＋ .claude/rules/*.md（paths: frontmatter でディレクトリ限定読込）。個人メモは CLAUDE.local.md。',
    agy:
      'AGENTS.md / GEMINI.md（常時）＋ .agents/rules/*.md（trigger: always_on / glob / model_decision / manual の4モード）。',
    citations: [
      {
        title: 'Best practices for Claude Code',
        url: 'https://code.claude.com/docs/en/best-practices',
        section: 'Keep CLAUDE.md short / Scope rules to one part of the codebase',
        claim: 'CLAUDE.md と paths 指定 .claude/rules/ の使い分け。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Prompting and instructions | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/prompting/',
        section: 'Rule activation modes',
        claim: '4種類の trigger モードによるルール発火制御。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'cmp-skills',
    dimension: '再利用スキル（SKILL.md）',
    claude:
      '.claude/skills/<name>/SKILL.md（500行未満・三人称 description・副作用ありは disable-model-invocation: true）。',
    agy:
      '.agents/skills/<name>/SKILL.md（500行未満・Progressive Disclosure・誤発火防止の Negative triggers "Don\'t use for..." 推奨）。',
    citations: [
      {
        title: 'Skill authoring best practices',
        url: 'https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices',
        section: 'Authoring guidelines',
        claim: 'Claude Agent Skills の行数・構造・自由度設計ガイド。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Agent skills | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/skills/',
        section: 'Best practices',
        claim: 'AGY Agent Skills の Progressive Disclosure・サイズ上限・Negative triggers。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'cmp-verify',
    dimension: '品質検証・人間との協働',
    claude:
      '自己検証コマンド（test/lint/build）＋ /diff・/code-review ＋ 別コンテキストの Spec 突合・敵対レビュー ＋ Stop Hook 強制。',
    agy:
      '末尾 Verification コマンド ＋ Implementation Plan へのインラインコメント ＋ /browser 実画面検証＆Walkthrough スクショ ＋ /learn 還流。',
    citations: [
      {
        title: 'Best practices for Claude Code',
        url: 'https://code.claude.com/docs/en/best-practices',
        section: 'Give Claude a check to run',
        claim: 'チェック実行・Spec 突合・Stop hook による検証担保。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Artifacts & Browser command | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/artifacts/',
        section: 'Overview',
        claim: 'Plan / Walkthrough / Screenshot など Artifacts を介した検証とフィードバック。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'cmp-parallel',
    dimension: '並列化・マルチエージェント',
    claude:
      'サブエージェント（.claude/agents/*.md）での探索・監査隔離、/tasks・/background、Dynamic Workflows。',
    agy:
      'Orchestrator（Planner＋Executor協調）、/swarm（共有ボード並列）、/run-workflow（Python並列/逐次）、/teamwork（長期マイルストーン）、Worktree 分離。',
    citations: [
      {
        title: 'Create custom subagents',
        url: 'https://code.claude.com/docs/en/sub-agents',
        section: 'Overview',
        claim: 'サブエージェントによるコンテキスト隔離とモデルルーティング。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Choose a model & Teamwork | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/models/',
        section: 'Orchestrator',
        claim: 'Orchestrator モードとマルチエージェント実行パターンの体系。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
]
