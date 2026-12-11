import type {
  ComparisonRow,
  HarnessAntiPatternRow,
  HarnessQuadrant,
} from '@/types/cheatsheet'
import { VERIFIED_DATE } from '@/data/platforms'

export const PLATFORM_COMPARISON_ROWS: ComparisonRow[] = [
  {
    id: 'cmp-paradigm',
    dimension: '基本パラダイム',
    claude:
      '明確・直接的な指示と背景（Why）共有で推論・生成品質を最大化。Claude Code では達成成果＋自己検証コマンド＋決定論的ガードレールで自律実行。',
    agy:
      'エディタ・ターミナル・ブラウザを横断する Agent-first Loop（調査→計画→ツール実行→実測検証→自己修復）＋ Artifacts 協働。',
    citations: [
      {
        title: 'Prompting best practices',
        url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices',
        section: 'General principles',
        claim: 'Be clear and direct・背景(Why)共有・明確な境界分離のコア原則。',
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
    id: 'cmp-format',
    dimension: 'プロンプト記法（XML vs Markdown）',
    claude:
      '最新モデルでは XML・Markdown ともに有効（性能差は縮小）。CLAUDE.md/SKILL.md は Markdown 仕様、日常指示は平文/MD。複数文書・Few-shot・生設計書貼付など境界衝突を防ぎたい時だけ XML が合理的。',
    agy:
      'Gemini API 公式も「XML・Markdown どちらも有効・1プロンプト内での統一が重要」と明記。AGENTS.md/SKILL.md は Markdown 仕様、実行指示は4要素の明確な技術文書（MD既定・任意で XML 切替可）。',
    citations: [
      {
        title: 'Effective context engineering for AI agents',
        url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
        section: 'System prompts & formatting',
        claim: 'XML tagging または Markdown headers を推奨しつつ、モデル性能向上に伴い正確な記法の重要性は低下と明記。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Prompt design strategies (Gemini API)',
        url: 'https://ai.google.dev/gemini-api/docs/prompting-strategies',
        section: 'Use consistent formatting',
        claim: 'XML-style tags も Markdown 見出しもどちらも有効であり、1つのプロンプト内で1形式に統一することが重要と明記。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'System instructions for agentic AI (Google Cloud)',
        url: 'https://docs.cloud.google.com/gemini/docs/discover/engineer-agentic-prompts',
        section: 'Structuring system instructions',
        claim: 'Google Cloud 公式のエージェント System Instructions ガイドでもポリシー分離に XML タグ例を提示。',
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
      'CLAUDE.md（常時・200行未満推奨）＋ .claude/rules/*.md（paths: frontmatter でディレクトリ限定読込）。個人メモは CLAUDE.local.md。',
    agy:
      'AGENTS.md / GEMINI.md（公式1ファイル上限 24 KB・共有予算 20,000 tokens）＋ .agents/rules/*.md（trigger: always_on / glob / model_decision / manual の4モード）。',
    citations: [
      {
        title: 'Best practices for Claude Code',
        url: 'https://code.claude.com/docs/en/best-practices',
        section: 'Keep CLAUDE.md short / Scope rules to one part of the codebase',
        claim: 'CLAUDE.md と paths 指定 .claude/rules/ の使い分け。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Rules | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/rules/',
        section: 'Size limits / Rule activation modes',
        claim: '1ファイル 24 KB 上限・20,000 tokens 共有予算・4種 trigger によるルール発火制御。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'cmp-skills',
    dimension: '再利用スキル（SKILL.md）',
    claude:
      '.claude/skills/<name>/SKILL.md（500行未満・三人称 description・frontmatter の XML 禁止・副作用ありは disable-model-invocation: true）。',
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
      'Single Agent First が前提。探索・監査隔離が必要な時だけサブエージェント（.claude/agents/*.md）、/tasks・/background を活用。',
    agy:
      'Single Agent First が前提。必要時に Orchestrator、/swarm（排他境界の共有ボード並列）、/run-workflow、/teamwork、Worktree 分離を使い分け。',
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

/**
 * Martin Fowler (2026-04) の Outer Harness 2×2 マトリクス
 * Feedforward（事前ガイド）× Feedback（事後検証） / Computational（決定的）× Inferential（確率的）
 */
export const HARNESS_QUADRANTS: HarnessQuadrant[] = [
  {
    id: 'hq-ff-comp',
    axisTiming: 'Feedforward（事前ガイド）',
    axisNature: 'Computational（決定的・高速）',
    title: '事前ガードレール・権限境界',
    summary: 'プロンプトに頼らず、実行前や読取前に機械的に許可・拒否を固定する層。',
    claudeExamples: '.claude/settings.json（permissions.deny / PreToolUse Hook / Sandbox）',
    agyExamples: '.agents/hooks.json（PreToolUse）・Project 権限プリセット・Worktree 分離',
  },
  {
    id: 'hq-ff-inf',
    axisTiming: 'Feedforward（事前ガイド）',
    axisNature: 'Inferential（確率的・LLM判断）',
    title: '最小限の前提・設計意図',
    summary: 'コードから読めない非標準要件と手順だけを短く渡し、自律判断に委ねる層。',
    claudeExamples: 'CLAUDE.md（<200行）・.claude/rules/（paths:）・SKILL.md',
    agyExamples: 'AGENTS.md（<24 KB / 目安200行）・.agents/rules/（4種 trigger）・SKILL.md',
  },
  {
    id: 'hq-fb-comp',
    axisTiming: 'Feedback（事後検証）',
    axisNature: 'Computational（決定的・高速）',
    title: '高速な機械テスト・決定論フック',
    summary: '最も費用対効果が高い品質ゲート。失敗ログだけを返して自己修復させる層。',
    claudeExamples: '単体テスト・type-check・lint・PostToolUse / Stop Hook・CI',
    agyExamples: '末尾 Verification コマンド・単体テスト・PostToolUse Hook・/browser Console 0件',
  },
  {
    id: 'hq-fb-inf',
    axisTiming: 'Feedback（事後検証）',
    axisNature: 'Inferential（確率的・LLM判断）',
    title: '別視点の敵対レビュー・定期棚卸し',
    summary: '機械テストで拾えない設計欠陥やハーネス腐敗を別コンテキストで監査する層。',
    claudeExamples: '別セッション Spec 突合・敵対レビュー・/doctor prompt-audit',
    agyExamples: 'Critic 敵対レビュー・/browser 視覚監査・/learn ＆ 定期引き算棚卸し',
  },
]

export const HARNESS_ANTIPATTERN_ROWS: HarnessAntiPatternRow[] = [
  {
    id: 'hap-verify-ritual',
    antiPattern: '毎ステップ／毎ツール呼出後の中間検証儀式',
    measuredHarm: '毎アクション再確認でコスト +23%、毎ツールレビュアーでコスト +89%（精度改善なし）',
    alternative: '完了時の最終チェック（テスト・Diff・/browser・/goal）へ集約し、失敗出力のみ返す',
    citations: [
      {
        title: 'Unhobbling agent harnesses (Anthropic, 2026-12)',
        url: 'https://claude.dev/blog/unhobbling-agent-harnesses/',
        section: 'Verification rituals & Redundant reviews',
        claim: '44チケット検証で中間検証儀式による+23%〜+89%のコスト増（精度改善なし）を実測。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'hap-context-bloat',
    antiPattern: 'CLAUDE.md / AGENTS.md へのリポ概要丸投げ・肥大化放置',
    measuredHarm: 'コンテキストファイルで推論コスト平均 +20%超、LLM自動生成は成功率平均 -3%低下',
    alternative: 'コードから読めない罠とコマンドだけに絞り、領域別は paths:/trigger: glob・Skills へ退避',
    citations: [
      {
        title: 'Evaluating AGENTS.md (ETH Zurich, arXiv:2602.11988)',
        url: 'https://arxiv.org/abs/2602.11988',
        section: 'Abstract / Findings',
        claim: '複数モデル・エージェント統制実験でコスト+20%超および自動生成時の成功率-3%低下を報告。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'hap-subagent-overuse',
    antiPattern: '不要なマルチエージェント・必須サブエージェント委任',
    measuredHarm: '専門サブエージェントへの事実確認必須化で重複調査が起きコスト +55%増',
    alternative: 'Single Agent First。単一エージェント＋Skills を基本とし、排他並列性がある時のみ /swarm 等を使う',
    citations: [
      {
        title: 'Unhobbling agent harnesses (Anthropic, 2026-12)',
        url: 'https://claude.dev/blog/unhobbling-agent-harnesses/',
        section: 'Mis-calibrated sub-agents',
        claim: '必須サブエージェント委任のコスト+55%増と、単一エージェント＋Skills優位の知見を報告。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'hap-rigid-process',
    antiPattern: '解決手順の過剰固定（旧モデル向け松葉杖の残留）',
    measuredHarm: 'フロンティアモデルの自律判断を抑圧（Claude Code は System Prompt 80%超削減でも劣化なし）',
    alternative: '手順の強制を避け Goal・Why・完了条件を示し、モデル更新ごとに「削除パス」で棚卸しする',
    citations: [
      {
        title: 'New rules of context engineering for Claude 5 (Anthropic)',
        url: 'https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/',
        section: 'Deleting obsolete guidance',
        claim: 'システムプロンプト80%以上削減でも評価劣化せず、ルール列挙から判断委譲への転換を提示。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Harness engineering (OpenAI, 2026-02)',
        url: 'https://openai.com/index/harness-engineering/',
        section: 'Environment & feedback loops',
        claim: '細かい手順指示よりフィードバックループ・構造テスト・ドリフト解消環境の設計を重視。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'hap-boosters',
    antiPattern: 'IMPORTANT / CRITICAL / MUST 連発 ＆ <thinking> 逐語抽出',
    measuredHarm: 'ブースター語句で未較正コスト +11%、<thinking> 強制は最新世代で拒否リスク',
    alternative: '通常の平易な表現に戻し、推論の深さは /effort や /boost、例外ゼロ強制は Hooks で制御',
    citations: [
      {
        title: 'Unhobbling agent harnesses (Anthropic, 2026-12)',
        url: 'https://claude.dev/blog/unhobbling-agent-harnesses/',
        section: 'Boosters & Reasoning scaffolds',
        claim: 'ブースター語句のコスト+11%増と、思考スキャフォールド廃止・effort制御への移行を提示。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'hap-tool-bloat',
    antiPattern: '専用ツールの乱立 ＆ 決定論・確率論の取り違え',
    measuredHarm: '過剰ツールで選択ミス・遅延増（80%削減で成功率 80%→100%・3.5倍高速化の事例）',
    alternative: '汎用シェル・基本ツール＋Skills を土台にし、例外ゼロ規約は Hooks / CI（Computational）へ分離',
    citations: [
      {
        title: 'We removed 80% of our agent\'s tools (Vercel)',
        url: 'https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools',
        section: 'Results',
        claim: '15+の専用ツールをbash+SQLの2種に削減し成功率・速度・トークン効率が大幅改善。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Harness engineering for coding agent users (Martin Fowler)',
        url: 'https://martinfowler.com/articles/harness-engineering.html',
        section: 'Computational vs Inferential',
        claim: 'Outer Harness における決定的チェック（Computational）と確率的ガイド（Inferential）の分離体系。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
]
