import type { PromptTemplate } from '@/types/prompt'
import { VERIFIED_DATE } from '@/data/platforms'

export const agyMultiAgentAndAssetsTemplates: PromptTemplate[] = [
  {
    id: 'agy-swarm-parallel',
    platform: 'agy',
    categoryId: 'build-autonomous',
    title: '排他ファイル境界の並列開発・同時監査（/swarm）',
    shortTitle: '並列ワーカー開発・調査 (/swarm)',
    summary:
      '単一エージェントでは重い独立タスクを共有ボード上で並列稼働させる /swarm テンプレート。ファイル衝突を防ぐ排他境界＋独立 @verifier 検証を組み込む。',
    tags: ['/swarm', '並列', 'マルチエージェント', '1→N'],
    difficulty: 'advanced',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'flexible-md',
    renderer: 'agy-multi-agent',
    agyGuidance: {
      recommendedCommands: ['/swarm'],
      autoPrefixCommand: '/swarm',
      recommendedMode: 'Orchestrator',
      artifactHint: 'Single Agent First：単一エージェント＋Skillsで済む作業には使わず、明確な並列性・排他境界がある場面に絞ります。',
    },
    quickPrompt: `## Goal
[並列で調査・実装したい全体目標を記載]

## Workers & Exclusive File Ownership
- \`worker-1\`: [担当ディレクトリ/調査テーマ1]
- \`worker-2\`: [担当ディレクトリ/調査テーマ2]
- \`integrator\`: 上記2名の結果を統合して最終提案を作成

## Constraints
- 各ワーカーは担当外のファイルを編集しないこと（排他境界を厳守）
- すべての主張にファイル行番号または実確認済みURLを添え、未確認事項は「未確認」と明記すること

## Independent Verification
統合後に型チェック・テストまたは \`git status\` で衝突がないことを確認して報告してください。`,
    quickPromptNote: '[] の担当境界を埋めて実行（真に並列な作業向け）',
    fields: [
      {
        key: 'goal',
        label: 'Goal（スウォーム全体の達成目標）',
        type: 'textarea',
        group: '全体目標',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'workers',
        label: 'Workers & File Ownership（役割と排他的担当ファイル）',
        type: 'textarea',
        group: 'ワーカー分担',
        required: true,
        rows: 5,
        outputHeading: 'Workers & Exclusive File Ownership',
        qualityRole: 'scope',
        helpText: 'ワーカー同士が同じファイルを同時編集しないよう、担当ディレクトリ/ファイルを明確に分けます。',
      },
      {
        key: 'constraints',
        label: 'Constraints（共通インターフェース・編集禁止規約）',
        type: 'textarea',
        group: '制約',
        required: true,
        outputHeading: 'Shared Contracts & Constraints',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'verification',
        label: 'Independent Verification（独立 @verifier の検証タスク）',
        type: 'textarea',
        group: '独立検証',
        required: true,
        outputHeading: 'Independent Verification',
        qualityRole: 'verification',
      },
    ],
    presets: [
      {
        id: 'default',
        label: '調査3担当＋設計統合1担当の並列リサーチ記入例',
        description: '衝突ゼロで並列調査→統合設計を回す /swarm 例',
        values: {
          goal: '現行リポジトリの多プラットフォーム拡張に向けて、コード監査・公式ドキュメント調査・アーキテクチャ設計を並列で実施し、実装計画書を策定してください。',
          workers:
            '- `codebase-auditor`: 既存 `src/` 配下の監査のみ（読み取り専用）\n- `claude-docs-researcher`: Claude / Claude Code 公式ドキュメント一次調査（URL付き）\n- `agy-docs-researcher`: Antigravity 公式ドキュメント一次調査（URL付き）\n- `architect-planner`: 上記3名の報告を受けてデータモデル・UI/UX・ロードマップを統合設計',
          constraints:
            '- 今回は調査と計画策定のみ。既存ソースファイルの編集・削除・コミットは行わないこと。\n- すべての主張にファイル行番号または一次公式URLを明記し、未確認事項は推測せず「未確認」と書くこと。',
          verification:
            '- 全担当の報告統合後、`git status` がクリーンであること、すべての参照URLが実確認済みであることを確認して最終レポートを提出する。',
        },
      },
    ],
    bestPracticeTips: [
      'Single Agent First：単一エージェント＋Skills で十分解けるタスクにマルチエージェントを使うと重複調査でコスト増（Anthropic検証で+55%事例）になりやすいため、明確な排他並列性がある時だけ使います。',
      '編集を伴う /swarm では、先に共通の型定義（Contract）を確定してから、ディレクトリ単位で排他担当を割り当てると競合が起きません。',
    ],
    citations: [
      {
        title: 'Build a playable 3D browser world | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/build-3d-browser-world/',
        section: 'Parallel workers with /swarm',
        claim: '役割と排他的ファイル境界を分けた /swarm ワーカー並列化と独立検証パターン。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'How AI agents work | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/how-agents-work/',
        section: 'Multi-agent patterns',
        claim: '/swarm・/run-workflow・/teamwork の適切な使い分け指針。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'agy-rules-setup',
    platform: 'agy',
    categoryId: 'assets-learn',
    title: 'プロジェクト常設ルール作成（AGENTS.md / .agents/rules/）',
    shortTitle: 'AGENTS.md / Rules 作成',
    summary:
      'AGY 公式の「Layer your instructions」に基づき、常時有効の AGENTS.md または 4種 trigger（always_on / glob / model_decision / manual）付き .agents/rules/*.md を生成。',
    tags: ['0→1', '1→N', 'AGENTS.md', '.agents/rules', '構成資産'],
    difficulty: 'beginner',
    artifactKind: 'asset',
    provenance: 'official',
    formatPolicy: 'fixed-md',
    renderer: 'agy-asset-md',
    counterpartId: { platform: 'claude', id: 'claude-md-setup' },
    agyGuidance: {
      targetFilePathTemplate: '.agents/rules/{{rule_name}}.md',
      artifactHint: 'プロジェクト全体常設なら AGENTS.md（frontmatter不要・公式1ファイル上限24 KB）、条件付きなら .agents/rules/<name>.md に保存します。',
    },
    quickPrompt: `このリポジトリの実態（package.json / テスト設定 / 既存規約）を読み取り、最小・高シグナルな AGENTS.md（ルート直下・frontmatter 不要）の草案を作成してください。

## 含める内容
- 開発・型チェック・単一テスト・ビルドの正確なコマンド
- コードを読んだだけでは気づきにくい設計境界・禁止依存・検証ルール

## 制約
- リポジトリのディレクトリ一覧などコードから自明な概要説明は書かないこと（推論コスト増・肥大化防止）
- 200行未満（公式1ファイル上限は 24 KB）に収め、特定領域だけの規約は \`.agents/rules/*.md\`（\`trigger: glob\`）への分離案として提示すること`,
    quickPromptNote: 'そのまま貼付OK（リポ自動解析・最小要件に厳選）',
    fields: [
      {
        key: 'output_target',
        label: '出力先ファイル形式',
        type: 'select',
        group: '配置・発火モード',
        required: true,
        defaultValue: 'agents_md',
        options: [
          { value: 'agents_md', label: 'AGENTS.md（ルート直下・常時有効・frontmatter なし）' },
          { value: 'modular_rule', label: '.agents/rules/<name>.md（trigger frontmatter 付き領域ルール）' },
        ],
        qualityRole: 'metadata',
      },
      {
        key: 'commands',
        label: 'ビルド・テスト・検証コマンド',
        type: 'textarea',
        group: 'ルール本文',
        required: true,
        outputHeading: 'Verification Commands',
        qualityRole: 'verification',
      },
      {
        key: 'conventions',
        label: '設計規約・禁止事項（Negative Constraints）',
        type: 'textarea',
        group: 'ルール本文',
        required: true,
        outputHeading: 'Conventions & Negative Constraints',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'rule_name',
        label: 'ルールファイル名（.agents/rules/ 選択時・kebab-case）',
        type: 'text',
        group: '配置・発火モード',
        placeholder: 'frontend-conventions',
        qualityRole: 'metadata',
      },
      {
        key: 'trigger',
        label: 'trigger モード（.agents/rules/ 選択時）',
        type: 'select',
        group: '配置・発火モード',
        defaultValue: 'glob',
        options: [
          { value: 'always_on', label: 'always_on — 毎ターン常時適用' },
          { value: 'glob', label: 'glob — 対象ファイルパターン一致時のみ適用（推奨）' },
          { value: 'model_decision', label: 'model_decision — description から自律判断して適用' },
          { value: 'manual', label: 'manual — App で @rules: 明示参照時のみ適用' },
        ],
        qualityRole: 'metadata',
      },
      {
        key: 'globs',
        label: '対象 glob パターン（trigger=glob 時・カンマ区切り）',
        type: 'text',
        group: '配置・発火モード',
        placeholder: 'src/components/**/*.vue, src/views/**/*.vue',
        qualityRole: 'scope',
      },
      {
        key: 'description',
        label: 'ルールの適用意図（model_decision 等で参照）',
        type: 'text',
        group: '配置・発火モード',
        placeholder: 'Vue 3 コンポーネントとスタイル実装時の規約と検証コマンド',
        qualityRole: 'context',
      },
    ],
    presets: [
      {
        id: 'root-agents-md',
        label: 'AGENTS.md（ルート常時有効）の記入例',
        description: 'frontmatter 不要でリポジトリ全体に効く常設ルール例',
        values: {
          output_target: 'agents_md',
          commands:
            '- 型チェック: `npm run type-check`\n- 単体テスト: `npm run test:unit -- --run`\n- ビルド検証: `npm run build`',
          conventions:
            '- データ定義は `src/data/` に集約（SSOT）。ルートやビューへ重複定義しない。\n- スタイルは `src/styles/tokens.css` のカスタムプロパティを使用し、外部UIライブラリを追加しない。\n- UI変更後は `/browser` で 1440px / 390px 表示と Console エラー 0件を確認する。',
          rule_name: '',
          trigger: 'glob',
          globs: '',
          description: '',
        },
      },
      {
        id: 'modular-glob-rule',
        label: '.agents/rules/（glob 条件付き）の記入例',
        description: '対象ファイル作業時だけ読み込まれるモジュラールール例',
        values: {
          output_target: 'modular_rule',
          rule_name: 'vue-frontend',
          trigger: 'glob',
          globs: 'src/**/*.vue, src/styles/**/*.css',
          description: 'Vue 3 Composition API コンポーネントと CSS トークン運用の規約',
          commands:
            '- 型チェック: `npm run type-check`\n- 単体テスト: `npm run test:unit -- --run`\n- ビルド検証: `npm run build`',
          conventions:
            '- `<script setup lang="ts">` を使用し、Props・Emits には必ず型を付ける。\n- 色・余白・角丸は `src/styles/tokens.css` の CSS カスタムプロパティを使い、生カラー直書きを避ける。\n- 新しい外部UIフレームワークは追加しない。\n- UI変更後は `/browser` で 390px / 1440px 表示と Console エラー 0件を確認する。',
        },
      },
    ],
    bestPracticeTips: [
      'AGY 公式の 1ファイル上限は 24 KB（共有予算 20,000 tokens）ですが、ETH Zurich 研究では過剰なリポ概要記述が推論コスト+20%超を招くと報告されているため、非標準の最小要件（200行未満目安）に絞るのが効果的です。',
    ],
    citations: [
      {
        title: 'Rules | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/rules/',
        section: 'Size limits / Rule activation modes',
        claim: '1ファイル上限 24 KB（超過分は自動切り詰め）、共有予算 20,000 tokens、4種 trigger を公式定義。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Prompting and instructions | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/prompting/',
        section: 'Layer your instructions',
        claim: 'AGENTS.md / GEMINI.md（常時）と .agents/rules/*.md（4種 trigger）の公式仕様。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'agy-skill-authoring',
    platform: 'agy',
    categoryId: 'assets-learn',
    title: '再利用 Agent Skill 作成（.agents/skills/<name>/SKILL.md）',
    shortTitle: 'AGY SKILL.md 作成',
    summary:
      '非推奨になった旧 Workflows に代わる公式推奨の再利用パッケージ。Progressive Disclosure・サイズ上限・Negative triggers（誤発火防止）を厳守。',
    tags: ['Skills', 'SKILL.md', 'Workflows移行', '構成資産'],
    difficulty: 'intermediate',
    artifactKind: 'asset',
    provenance: 'official',
    formatPolicy: 'fixed-md',
    renderer: 'agy-asset-md',
    counterpartId: { platform: 'claude', id: 'claude-skill-authoring' },
    agyGuidance: {
      targetFilePathTemplate: '.agents/skills/{{skill_name}}/SKILL.md',
      artifactHint: '長文リファレンスは同フォルダ内の references/、実行スクリプトは scripts/ へ分離します。',
    },
    quickPrompt: `直近の作業で繰り返した手順を \`.agents/skills/<skill-name>/SKILL.md\` として作成したいです。

## 要件
- frontmatter の \`name\` は 64文字以下の kebab-case、\`description\` は 1,024文字以下で三人称＋誤発火防止の Negative triggers（\`Don't use for ...\`）を必ず含める
- 本文は 500行未満に抑え、判断分岐（Decision Tree）と完了検証だけを簡潔に記述する
- 詳細仕様や長いスクリプトがあれば \`references/\`・\`scripts/\` へ分離する

まずスキル名・発火条件・Negative triggers・保存先パスを提案してください。`,
    quickPromptNote: 'そのまま貼付OK（直近手順を SKILL.md 化）',
    fields: [
      {
        key: 'skill_name',
        label: 'name（64文字以下・kebab-case）',
        type: 'text',
        group: 'Frontmatter',
        required: true,
        placeholder: 'release-readiness-check',
        qualityRole: 'metadata',
      },
      {
        key: 'description',
        label: 'description（三人称・発火キーワード含む・1,024文字以下）',
        type: 'textarea',
        group: 'Frontmatter',
        required: true,
        qualityRole: 'context',
      },
      {
        key: 'negative_triggers',
        label: 'Negative triggers（誤発火防止：使わない場面）',
        type: 'text',
        group: 'Frontmatter',
        placeholder: 'editing documentation typos or running quick single-file unit tests',
        helpText: '自動で "Don\'t use for ..." として frontmatter の description に結合されます。',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'decision_tree',
        label: 'Decision Tree / 実行手順（500行未満）',
        type: 'textarea',
        group: '手順本体',
        required: true,
        outputHeading: 'Procedure & Decision Tree',
        qualityRole: 'instructions',
      },
      {
        key: 'verification',
        label: '完了検証＆出力形式',
        type: 'textarea',
        group: '手順本体',
        outputHeading: 'Verification',
        qualityRole: 'verification',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'リリース前品質ゲート実行スキルの記入例',
        description: '型チェック→テスト→ビルド→/browser 確認を定型化する SKILL.md 例',
        values: {
          skill_name: 'release-readiness-check',
          description:
            'Runs the full pre-release verification gate including type-checking, unit tests, production build, and browser smoke check. Use when preparing a release or final PR check.',
          negative_triggers:
            'single-line typo edits, brainstorming design ideas, or initial repo exploration',
          decision_tree:
            '1. Run `npm run type-check` and `npm run test:unit -- --run`.\n   - If either fails, stop and report failing tests with file paths.\n2. Run `npm run build` and verify `dist/` is generated without errors.\n3. If UI files changed (`src/views/**`, `src/components/**`, `src/styles/**`), start preview server and verify key routes via `/browser` (Desktop 1440px & Mobile 390px, 0 console errors).',
          verification:
            '- Summarize command exit codes, build artifact check, and (if applicable) browser screenshots in Walkthrough.',
        },
      },
    ],
    bestPracticeTips: [
      '旧 .agents/workflows/*.md は非推奨です。手順の再利用は必ず SKILL.md（/migrate-workflows で移行可）へ集約します。',
      'Negative triggers（Don\'t use for...）を入れると、似た話題での誤発火を防いでコンテキストを綺麗に保てます。',
    ],
    citations: [
      {
        title: 'Agent skills | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/skills/',
        section: 'Best practices / Size limits and token budgets',
        claim: 'name≤64・description≤1,024・本文<500行・Negative triggers・Decision tree の公式推奨。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Workflows to skills migration | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/migration/workflows-to-skills/',
        section: 'Overview',
        claim: '旧 Workflows から Agent Skills への移行推奨。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'agy-harness-audit',
    platform: 'agy',
    categoryId: 'assets-learn',
    title: 'Rules・Skills 棚卸し＆引き算監査（AGENTS.md / .agents/）',
    shortTitle: 'Rules・Skills 引き算監査',
    summary:
      'AGENTS.md・.agents/rules/・.agents/skills/・hooks.json の肥大化・ルール衝突・旧 Workflows 残骸・過剰制約を読み取り専用で監査し、高シグナルに保つ 1→N テンプレート。',
    tags: ['1→N', 'ハーネス設計', '棚卸し', 'アンチパターン', 'AGENTS.md', '人気'],
    difficulty: 'intermediate',
    artifactKind: 'prompt',
    provenance: 'popular-with-official-principles',
    provenanceNote:
      'AGY 公式 Rules サイズ仕様（24 KB / 20,000 tokens）と ETH Zurich 研究・2026年ハーネスアンチパターン知見を棚卸し監査プロンプトとして統合。',
    formatPolicy: 'flexible-md',
    renderer: 'agy-agent-task',
    counterpartId: { platform: 'claude', id: 'claude-harness-audit' },
    agyGuidance: {
      recommendedMode: 'Planning Mode',
      artifactHint: '読み取り専用監査のためファイルを変更せず、削除・分離・Hooks移管案だけを受け取れます。',
    },
    quickPrompt: `## Goal
このリポジトリの \`AGENTS.md\`・\`GEMINI.md\`・\`.agents/rules/\`・\`.agents/skills/\`・\`.agents/hooks.json\`（および旧 \`.agents/workflows/\` の有無）を読み取り専用で棚卸しし、削減・整理案を作成してください。

## Scope & Audit Criteria
1. コードから自明なリポ概要・古いコマンド/パス・24 KB（実務目安200行）に近い肥大化
2. 複数ルールファイル間の衝突・重複、\`always_on\` から \`trigger: glob\` へ逃がすべき領域ルール
3. Negative triggers が欠けている Skill、非推奨の旧 \`.agents/workflows/\` 残存
4. 2026年ハーネスアンチパターン（過剰強調語・毎ステップ再確認の検証儀式・例外ゼロ規約の Rules 放置）

## Constraints
- 今回は監査のみ。リポジトリ内のファイルは一切編集しないこと（without editing any files）

## Verification
各ファイルの実測サイズ（行数・bytes）と削除候補・glob分離候補・hooks.json 移管候補を \`file:line\` 付きで一覧化してください。`,
    quickPromptNote: '編集不要・そのまま貼付OK（リポ自動棚卸し）',
    fields: [
      {
        key: 'goal',
        label: 'Goal（棚卸し・削減したい課題）',
        type: 'textarea',
        group: '監査目的',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'scope',
        label: 'Scope（対象の Rules / Skills / Hooks パス）',
        type: 'textarea',
        group: '監査対象',
        required: true,
        outputHeading: 'Scope & Target Assets',
        qualityRole: 'scope',
      },
      {
        key: 'constraints',
        label: 'Constraints（編集禁止・削減基準）',
        type: 'textarea',
        group: '制約',
        required: true,
        outputHeading: 'Constraints',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'verification',
        label: 'Verification（実測サイズと前後比較の検証計画）',
        type: 'textarea',
        group: '検証基準',
        required: true,
        outputHeading: 'Verification',
        qualityRole: 'verification',
      },
    ],
    presets: [
      {
        id: 'default',
        label: '肥大化した AGENTS.md / .agents/ の定期引き算監査記入例',
        description: 'ルール衝突・自明情報・旧 Workflows・Hooks移管候補を一括診断する例',
        values: {
          goal: '運用で継ぎ足してきた AGENTS.md と .agents/ 配下のルール・スキルを棚卸しし、コンテキスト肥大化やルール衝突を引き起こしている記述を引き算で整理する計画を作ってください。',
          scope:
            '- `AGENTS.md`, `GEMINI.md`, `.agents/rules/*.md`, `.agents/skills/*/SKILL.md`, `.agents/hooks.json`\n- 非推奨の `.agents/workflows/` が残っていないかも併せて確認',
          constraints:
            '- 今回は読み取り専用監査のみ。ファイルは一切編集しないこと（without editing any files）。\n- 「コードを見れば分かるリポ概要」「1回限りの一時的メモ」「複数ファイル間の矛盾」を削除・統合候補として明示すること。',
          verification:
            '1. 各ルールファイルの行数と UTF-8 bytes（公式1ファイル上限 24 KB に対する比率）を計測して表にする。\n2. 削除候補・`trigger: glob` 分離候補・`.agents/hooks.json` 移管候補を `file:line` と根拠付きで報告する。\n3. 整理前後で代表タスクの品質とターン数を比較する確認手順を添える。',
        },
      },
    ],
    bestPracticeTips: [
      '`/learn` でルールを増やすだけでなく、モデル更新や月次のタイミングで「引き算監査」を回すとルール衝突と文脈汚染を防げます。',
    ],
    citations: [
      {
        title: 'Rules | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/rules/',
        section: 'Size limits / Rule activation modes',
        claim: '1ファイル上限 24 KB・共有予算 20,000 tokens・4種 trigger によるコンテキスト制御。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Evaluating AGENTS.md (ETH Zurich, arXiv:2602.11988)',
        url: 'https://arxiv.org/abs/2602.11988',
        section: 'Abstract / Findings',
        claim: '過剰なコンテキストファイルは推論コスト+20%超、LLM自動生成は成功率-3%低下。非標準の最小要件に絞るべきと報告。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'agy-learn-capture',
    platform: 'agy',
    categoryId: 'assets-learn',
    title: 'セッション学びの恒久資産化（/learn レビューガイド）',
    shortTitle: '学びの資産化 (/learn)',
    summary:
      'セッション中に修正した規約やハマった環境手順を /learn で振り返らせ、Rule と Skill に正しく仕分けしてリポジトリへ定着させる。',
    tags: ['/learn', 'Self-improvement', 'Rules', 'Skills', '1→N'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'flexible-md',
    renderer: 'agy-agent-task',
    agyGuidance: {
      recommendedCommands: ['/learn'],
      autoPrefixCommand: '/learn',
      recommendedMode: 'Planning Mode',
      artifactHint: '生成された learning_proposal.md をレビューしてから承認・保存します。',
    },
    quickPrompt: `## Goal
直近のセッションで私が軌道修正した点・ビルドやテストで詰まった罠・今後も繰り返す手順を振り返り、\`learning_proposal.md\` として整理してください。

## Target Scope
- チーム共通のリポ固有規約 → \`AGENTS.md\` または \`.agents/rules/*.md\`（領域限定は \`trigger: glob\`）
- 再利用する複数ステップ手順 → \`.agents/skills/<name>/SKILL.md\`（Negative triggers 必須）

## Constraints
- 1回限りの事情やコードを読めば自明な一般論は提案に含めないこと
- 既存ルールと重複・衝突する場合は新規作成ではなく既存ファイルの更新・統合案にすること`,
    quickPromptNote: '編集不要・そのまま貼付OK（セッション末に実行）',
    fields: [
      {
        key: 'goal',
        label: 'Goal（振り返りたい教訓・対象範囲）',
        type: 'textarea',
        group: '振り返り対象',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'scope',
        label: 'Scope（保存先スコープ：Workspace vs Global）',
        type: 'textarea',
        group: '仕分け方針',
        required: true,
        outputHeading: 'Target Scope',
        qualityRole: 'scope',
      },
      {
        key: 'constraints',
        label: 'Constraints（肥大化防止・品質基準）',
        type: 'textarea',
        group: '制約',
        required: true,
        outputHeading: 'Constraints',
        qualityRole: 'negative_constraints',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'セッション末のハマりどころ振り返り記入例',
        description: '今回直したポイントだけを最小・高シグナルに抽出して資産化する例',
        values: {
          goal: '直近のセッションで私が軌道修正した点、ビルド/テストで詰まった罠、今後また繰り返しやすい手順を振り返り、learning_proposal.md として整理してください。',
          scope:
            '- チーム全員に効くリポジトリ固有の規約・罠 → Workspace（`AGENTS.md` または `.agents/rules/*.md`）\n- 再利用する複数ステップ手順 → Workspace Skill（`.agents/skills/<name>/SKILL.md`）\n- 私個人の好み → Global（`~/.gemini/config/`）',
          constraints:
            '- 1回限りの一時的な事情や、コードを読めば自明な一般論は提案に含めないこと。\n- Skill を提案する場合は必ず誤発火防止の Negative triggers（Don\'t use for...）を含めること。\n- 既存の Rules / Skills と重複する場合は新規作成ではなく既存ファイルへの追記案にすること。',
        },
      },
    ],
    bestPracticeTips: [
      '「コードから自明なことは省き、重複時は既存追記にする」と指定することで、Rules 予算（20,000 tokens / 1ファイル24 KB）の肥大化を防げます。',
    ],
    citations: [
      {
        title: 'Learn command (/learn) | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/commands/learn/',
        section: 'Overview',
        claim: '/learn で振り返りから learning_proposal.md を作成し、承認後に Rules / Skills へ保存する。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
]
