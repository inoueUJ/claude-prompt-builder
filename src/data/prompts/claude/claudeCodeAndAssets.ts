import type { PromptTemplate } from '@/types/prompt'
import { VERIFIED_DATE } from '@/data/platforms'

export const claudeCodeAndAssetsTemplates: PromptTemplate[] = [
  {
    id: 'claude-md-setup',
    platform: 'claude',
    categoryId: 'assets',
    title: 'Claude Code：CLAUDE.md 作成・スリム化テンプレート',
    shortTitle: 'CLAUDE.md 作成・スリム化',
    summary:
      '公式推奨の「200行未満・コードから読めない情報だけ」を満たす CLAUDE.md を生成。/init 後のブラッシュアップや 1→N 棚卸しに最適。',
    tags: ['0→1', '1→N', 'CLAUDE.md', '/init', '構成資産'],
    difficulty: 'beginner',
    artifactKind: 'asset',
    provenance: 'official',
    renderer: 'claude-asset-md',
    counterpartId: { platform: 'agy', id: 'agy-rules-setup' },
    claudeGuidance: {
      structureLabel: 'CLAUDE.md 構成資産',
      targetFilePathTemplate: 'CLAUDE.md',
    },
    fields: [
      {
        key: 'project_title',
        label: 'プロジェクト名',
        type: 'text',
        group: '基本情報',
        required: true,
        placeholder: 'My Web App — Claude Code プロジェクト指針',
        qualityRole: 'metadata',
      },
      {
        key: 'commands',
        label: '開発・単一テスト・型チェックコマンド',
        type: 'textarea',
        group: 'コマンド（最重要）',
        required: true,
        outputHeading: 'Commands',
        qualityRole: 'verification',
        helpText: '全体テストだけでなく「1ファイルだけ高速実行するコマンド」を書くと検証ループが速くなります。',
        placeholder: 'npm run dev / npm run type-check / npx vitest run path/to/file.test.ts',
      },
      {
        key: 'architecture',
        label: 'コードから読み取りにくい設計方針・境界',
        type: 'textarea',
        group: '設計と罠',
        outputHeading: 'Architecture & Boundaries',
        qualityRole: 'context',
        placeholder: '状態管理の責務分離、APIクライアントの統一箇所など',
      },
      {
        key: 'gotchas',
        label: 'ハマりどころ・コピー禁止レガシー・禁止事項',
        type: 'textarea',
        group: '設計と罠',
        required: true,
        outputHeading: 'Gotchas & Non-Obvious Rules',
        qualityRole: 'constraints',
        helpText: '「既に2回以上指摘した罠」や「参考にしてはいけない古いコード」を書きます。例外ゼロ規約は Hooks へ。',
        placeholder: 'src/legacy/ は参照禁止、新規UIライブラリ追加禁止など',
      },
      {
        key: 'verification',
        label: '変更完了前の必須確認手順',
        type: 'textarea',
        group: '検証ルール',
        outputHeading: 'Verification Before Done',
        qualityRole: 'output_format',
        placeholder: 'type-check → 単体テスト → build の通過を確認してから報告',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'TypeScript + Vue/React Webアプリの CLAUDE.md',
        description: '200行未満の高シグナル CLAUDE.md スターター',
        values: {
          project_title: 'Project Instructions (CLAUDE.md)',
          commands:
            '- 開発サーバー: `npm run dev`\n- 型チェック: `npm run type-check`\n- 単一テスト実行: `npx vitest run src/path/to/target.test.ts`\n- 全テスト実行: `npm run test:unit -- --run`\n- 本番ビルド: `npm run build`',
          architecture:
            '- データ定義は `src/data/` に集約（SSOT）。ルート・ナビ・UI側へ重複定義しない。\n- 外部通信や副作用のない変換ロジックは純粋関数として切り出し単体テストを書く。',
          gotchas:
            '- CSSフレームワーク（Tailwind等）は導入しない。デザイントークンは `src/styles/tokens.css` を使用。\n- `public/_redirects` を削除しない（Cloudflare Pages SPA ルーティングに必須）。\n- 個人ローカル専用メモはこのファイルに書かず `CLAUDE.local.md` に分離する。',
          verification:
            '変更後は必ず `npm run type-check` と `npm run test:unit -- --run` を実行し、実行コマンドと結果を完了報告に含める。',
        },
      },
    ],
    bestPracticeTips: [
      'CLAUDE.md は200行未満に保ち、特定フォルダ限定ルールは .claude/rules/*.md（paths指定）へ分離するのが公式推奨です。',
      '配置後は /context all で読み込みを確認し、運用が進んだら /doctor prompt-audit で陳腐化を定期点検しましょう。',
    ],
    citations: [
      {
        title: 'Best practices for Claude Code',
        url: 'https://code.claude.com/docs/en/best-practices',
        section: 'Keep CLAUDE.md short',
        claim: 'CLAUDE.md は短く保ち、コードから推測できないコマンド・罠・規約のみを記載する。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'How Claude remembers your project',
        url: 'https://code.claude.com/docs/en/memory',
        section: 'Set up a project CLAUDE.md',
        claim: '/init で生成・改善提案を受け、/context all で読み込みを検証する。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'claude-skill-authoring',
    platform: 'claude',
    categoryId: 'assets',
    title: 'Claude Code：再利用 Skill 設計（.claude/skills/SKILL.md）',
    shortTitle: 'Claude SKILL.md 設計',
    summary:
      '公式の Skill Authoring Best Practices（500行未満・三人称 description・自由度設計・disable-model-invocation）準拠の SKILL.md を生成。',
    tags: ['Skills', 'SKILL.md', '自動化', '構成資産', 'Claude Code'],
    difficulty: 'intermediate',
    artifactKind: 'asset',
    provenance: 'official',
    renderer: 'claude-asset-md',
    counterpartId: { platform: 'agy', id: 'agy-skill-authoring' },
    claudeGuidance: {
      structureLabel: 'Agent Skill (SKILL.md)',
      targetFilePathTemplate: '.claude/skills/{{skill_name}}/SKILL.md',
    },
    fields: [
      {
        key: 'skill_name',
        label: 'Skill名（kebab-case）',
        type: 'text',
        group: 'Frontmatter',
        required: true,
        placeholder: 'reviewing-pull-requests',
        qualityRole: 'metadata',
        helpText: '動名詞（例: reviewing-prs / deploying-preview）または明確な機能名が推奨です。',
      },
      {
        key: 'description',
        label: 'description（三人称・いつ使うか）',
        type: 'textarea',
        group: 'Frontmatter',
        required: true,
        placeholder: 'Reviews git diffs for correctness, security issues, and missing tests. Use when preparing a PR or auditing changes.',
        qualityRole: 'context',
      },
      {
        key: 'disable_model_invocation',
        label: '自動起動の制御（副作用があるか）',
        type: 'select',
        group: 'Frontmatter',
        defaultValue: 'false',
        options: [
          { value: 'false', label: '自動起動を許可（通常の調査・レビュー・生成）' },
          { value: 'true', label: '手動起動のみ（disable-model-invocation: true / デプロイ・破壊的操作向け）' },
        ],
        qualityRole: 'constraints',
      },
      {
        key: 'workflow_steps',
        label: '実行手順チェックリスト',
        type: 'textarea',
        group: '手順本体',
        required: true,
        outputHeading: 'Workflow',
        qualityRole: 'instructions',
      },
      {
        key: 'verification',
        label: '検証・出力フォーマット',
        type: 'textarea',
        group: '手順本体',
        outputHeading: 'Verification & Output',
        qualityRole: 'output_format',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'PR前セルフレビュー＆簡素化スキル',
        description: '差分監査→テスト実行→報告を定型化する SKILL.md',
        values: {
          skill_name: 'pre-pr-audit',
          description:
            'Audits local git changes for correctness bugs, over-engineering, and missing tests before opening a pull request. Use when the user asks to audit, review, or prepare a branch for PR.',
          disable_model_invocation: 'false',
          workflow_steps:
            '1. `git status` と `git diff main...HEAD` を確認し、変更意図と影響範囲を把握する。\n2. 仕様漏れ・境界値・エラー処理・セキュリティリスク（秘密情報混入・認可漏れ）を点検する。\n3. 過剰な抽象化や不要な変更があれば簡素化案をまとめる。\n4. 型チェックおよび関連ユニットテストを実行して結果を記録する。',
          verification:
            '- ファイルを勝手に書き換えず、まず指摘とテスト結果を報告する。\n- 重大度（Blocker / High / Medium）ごとに `file:line` と修正案を提示する。',
        },
      },
    ],
    bestPracticeTips: [
      'デプロイや外部送信など副作用のあるスキルは必ず disable-model-invocation: true を設定し、明示的な /skill-name 実行のみにします。',
      'SKILL.md 本文は 500行未満に抑え、長い参照表やスクリプトは同フォルダ内の別ファイル（1階層まで）へ分離します。',
    ],
    citations: [
      {
        title: 'Skill authoring best practices',
        url: 'https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices',
        section: 'Authoring guidelines / Progressive disclosure',
        claim: '500行未満・三人称 description・1階層参照・チェックリスト形式を公式推奨。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Extend Claude with skills',
        url: 'https://code.claude.com/docs/en/skills',
        section: 'Control who invokes a skill',
        claim: '副作用のある手順は disable-model-invocation: true で自動発火を防止する。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'claude-code-verified-build',
    platform: 'claude',
    categoryId: 'claude-code',
    title: 'Claude Code：検証ループ付き自律実装（Build & Verify）',
    shortTitle: '検証ループ付き自律実装',
    summary:
      '「手順」ではなく「達成成果・既存リファレンス・自己検証コマンド・完了証拠」を渡して高品質に実装させる Claude Code 公式6原則プロンプト。',
    tags: ['Claude Code', '実装', '検証ループ', '0→1', '1→N'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'official',
    renderer: 'claude-code-task',
    counterpartId: { platform: 'agy', id: 'agy-four-part-build' },
    claudeGuidance: {
      structureLabel: 'Claude Code 実行依頼（Markdown）',
      recommendedEffort: 'high',
    },
    fields: [
      {
        key: 'outcome',
        label: '達成したい成果（Outcome）',
        type: 'textarea',
        group: 'ゴール',
        required: true,
        outputHeading: 'Outcome',
        qualityRole: 'goal',
        placeholder: '何を実装し、ユーザー・システムがどう振る舞えば完了か',
      },
      {
        key: 'references',
        label: '踏襲すべき既存パターン・参照ファイル（@path）',
        type: 'textarea',
        group: 'コンテキスト',
        outputHeading: 'References & Context',
        qualityRole: 'context',
        placeholder: '@src/features/example.ts の設計パターンに合わせる等',
      },
      {
        key: 'constraints',
        label: '制約・スコープ境界',
        type: 'textarea',
        group: '制約',
        outputHeading: 'Constraints',
        qualityRole: 'constraints',
        placeholder: '新規ライブラリ追加なし、既存公開API互換を維持、エッジケース込み',
      },
      {
        key: 'verification',
        label: '自己検証コマンド＆完了証拠',
        type: 'textarea',
        group: '検証ループ',
        required: true,
        outputHeading: 'Verification',
        qualityRole: 'verification',
        placeholder: '単体テスト追加 → npm run type-check && npm run test:unit -- --run → 出力結果を提示',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'CSVエクスポート機能の検証付き実装',
        description: '既存パターン準拠＋テスト通過証拠まで自律完遂させる例',
        values: {
          outcome:
            '一覧画面に現在フィルタ済みのデータを UTF-8（BOM付き）CSV でダウンロードできる機能を追加してください。空データ時・カンマ/改行/ダブルクォートを含むセルも安全にエスケープされること。',
          references:
            '- 既存の一覧状態: `@src/stores/workspaceStore.ts`\n- ユーティリティ配置とテスト流儀: `@src/renderers/utils.ts` に倣い、純粋関数として切り出すこと。',
          constraints:
            '- 外部CSVライブラリは追加せず標準APIで実装する。\n- 既存のフィルタロジックやURLクエリ仕様は変更しない。\n- 実装前に変更ファイル一覧を簡潔に示してから着手する。',
          verification:
            '1. 正常系・空配列・カンマ/改行/引用符を含むエスケープの単体テストを追加する。\n2. `npm run type-check` と `npm run test:unit -- --run` と `npm run build` を実行する。\n3. 実行したコマンドとパス結果、変更ファイル一覧を完了報告に含める。',
        },
      },
    ],
    bestPracticeTips: [
      'Claude Code 公式 Prompt Library の6要素（成果・検証手段・リファレンス・数値目標・実物・出力形式）を満たしています。',
      '広範囲な変更の場合は実行前に /plan で計画承認を挟むと安全です。',
    ],
    citations: [
      {
        title: 'Prompt library - Claude Code Docs',
        url: 'https://code.claude.com/docs/en/prompt-library',
        section: 'Build / Test / Verify',
        claim: '手順の細部より「成果」「参照リファレンス」「自己検証コマンド」を与える公式パターン。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Best practices for Claude Code',
        url: 'https://code.claude.com/docs/en/best-practices',
        section: 'Give Claude a check to run',
        claim: 'テストや型チェック等の検証手段を与えることで精度と自律修正力を最大化。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'tdd-bug-fix',
    platform: 'claude',
    categoryId: 'claude-code',
    title: '再現テスト駆動バグ解析＆修正（TDD Debug）',
    shortTitle: '再現テスト駆動バグ修正',
    summary:
      'エラーログ実物を渡し「先に失敗する再現テストを書く → 根本原因を特定 → 最小差分で修正してグリーンにする」安全な1→N修正プロンプト。',
    tags: ['デバッグ', 'TDD', 'バグ修正', '1→N'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'official',
    renderer: 'claude-xml',
    counterpartId: { platform: 'agy', id: 'agy-boost-debug' },
    claudeGuidance: {
      structureLabel: 'XML構造化（再現テスト先行）',
      recommendedEffort: 'high',
    },
    fields: [
      {
        key: 'symptom',
        label: '起きている現象・再現手順',
        type: 'textarea',
        group: '障害情報',
        required: true,
        outputTag: 'symptom',
        qualityRole: 'context',
      },
      {
        key: 'error_log',
        label: 'エラーログ・スタックトレース（実物そのまま）',
        type: 'textarea',
        group: '障害情報',
        required: true,
        outputTag: 'error_log',
        qualityRole: 'input',
        helpText: '自分の言葉で要約せず、ターミナル出力をそのまま貼るのが公式推奨です。',
      },
      {
        key: 'instructions',
        label: '修正の進め方（再現テスト先行）',
        type: 'textarea',
        group: '手順・制約',
        required: true,
        outputTag: 'instructions',
        qualityRole: 'instructions',
      },
      {
        key: 'constraints',
        label: '制約・影響範囲ガード',
        type: 'textarea',
        group: '手順・制約',
        outputTag: 'constraints',
        qualityRole: 'constraints',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'ルート遷移後の状態残留バグ修正',
        description: '失敗テストを先に固定してから根本修正する実例',
        values: {
          symptom:
            '/tech タブで tech_stack を入力した後、/writing タブへ遷移しても生成結果に <tech_stack> が残り続ける。',
          error_log:
            'Expected generatedPrompt on /writing not to contain "<tech_stack>", but received:\n<tech_stack>\nReact, TypeScript\n</tech_stack>',
          instructions:
            '以下の順で進めてください：\n1. まずコードを読み、この不具合の根本原因を特定して説明してください。\n2. 修正前に、このバグを確実に再現する「失敗するユニットテスト」を1件追加して失敗を確認してください。\n3. 根本原因を最小差分で修正し、追加テストおよび既存テスト全件が通ることを確認してください。',
          constraints:
            '- 対症療法的な回避策ではなく、状態モデル側の根本原因を直すこと。\n- 既存の公開API・コンポーネントPropsの互換性は維持すること。',
        },
      },
    ],
    bestPracticeTips: [
      '「失敗テスト先行」を指示すると、テストが本当にバグを再現していることを保証でき、再発防止にもなります。',
    ],
    citations: [
      {
        title: 'Prompt library - Claude Code Docs',
        url: 'https://code.claude.com/docs/en/prompt-library',
        section: 'Debug',
        claim: '実物ログと再現手順を与え、再現テストを書いてから修正する公式デバッグ手法。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'session-handoff-dump',
    platform: 'claude',
    categoryId: 'claude-code',
    title: 'セッション引き継ぎダンプ（Context Handoff）',
    shortTitle: 'セッション引き継ぎダンプ',
    summary:
      '会話が長くなりコンテキスト肥大（context rot）が起きる前に、新セッション（/clear 後）へ高シグナルな状態だけを引き継ぐ人気運用プロンプト。',
    tags: ['Context Engineering', '/clear', '引き継ぎ', '1→N', '人気'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'popular-with-official-principles',
    provenanceNote:
      '長期タスクでのコンテキスト管理（構造化ノート＋/clear 戦略）の公式原則と、開発現場で定番のセッション引き継ぎパターンを融合。',
    renderer: 'claude-xml',
    claudeGuidance: {
      structureLabel: 'XML構造化（コンテキスト圧縮）',
      recommendedEffort: 'medium',
    },
    fields: [
      {
        key: 'goal',
        label: '現在進めている全体タスク',
        type: 'text',
        group: '引き継ぎ対象',
        required: true,
        outputTag: 'current_goal',
        qualityRole: 'goal',
      },
      {
        key: 'instructions',
        label: '引き継ぎメモに含める項目',
        type: 'textarea',
        group: '出力内容',
        required: true,
        outputTag: 'instructions',
        qualityRole: 'instructions',
      },
      {
        key: 'output_format',
        label: '出力形式（次のセッション先頭に貼れる形式）',
        type: 'textarea',
        group: '出力内容',
        outputTag: 'output_format',
        qualityRole: 'output_format',
      },
    ],
    presets: [
      {
        id: 'default',
        label: '新セッション移行用 HANDOFF.md 生成',
        description: '/clear 前に実行し、次のセッションを最速で再開するためのダンプ',
        values: {
          goal: '認証ミドルウェアのリファクタリングと結合テスト追加',
          instructions:
            'このセッションを閉じて /clear 後に新しいセッションで作業を再開します。\n次のセッションの Claude が迷わず最短で続行できるよう、これまでの決定事項と現在地を漏れなく圧縮した引き継ぎメモを作成してください。\n- 既に完了した変更（ファイルパスと変更要点）\n- 採用した設計判断と「却下した案とその理由」（同じ試行錯誤を繰り返さないため）\n- 未解決の課題・残タスク（優先順）\n- 直近で実行したテスト/ビルド結果と次に叩くべき検証コマンド',
          output_format:
            'そのまま新セッションの最初のプロンプトとして貼り付けられる Markdown 形式（60行以内・高密度・冗長な経緯説明なし）で出力してください。',
        },
      },
    ],
    bestPracticeTips: [
      '「却下した案とその理由」を引き継ぎに含めると、新セッションで同じ失敗アプローチを繰り返すのを防げます。',
    ],
    citations: [
      {
        title: 'Effective context engineering for AI agents',
        url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
        section: 'Structured note-taking / Compaction',
        claim: '長期タスクではコンテキスト肥大による精度低下を防ぐため、構造化ノートとフレッシュな再開を推奨。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Commands - Claude Code Docs',
        url: 'https://code.claude.com/docs/en/commands',
        section: 'Between sessions (/clear)',
        claim: '/clear でプロジェクトメモリを保持しつつコンテキストをリセットする運用。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
]
