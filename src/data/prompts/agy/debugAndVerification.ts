import type { PromptTemplate } from '@/types/prompt'
import { VERIFIED_DATE } from '@/data/platforms'

export const agyDebugAndVerificationTemplates: PromptTemplate[] = [
  {
    id: 'agy-boost-debug',
    platform: 'agy',
    categoryId: 'debug-research',
    title: '難解バグ・競合状態・性能障害の深層解析＆修正（/boost）',
    shortTitle: '難問デバッグ (/boost)',
    summary:
      '通常の修正ループでは解けない競合状態・メモリリーク・断続障害を、/boost の深層推論と反証ループで根本解決する。',
    tags: ['/boost', 'デバッグ', '性能障害', '1→N'],
    difficulty: 'intermediate',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'flexible-md',
    renderer: 'agy-agent-task',
    counterpartId: { platform: 'claude', id: 'tdd-bug-fix' },
    agyGuidance: {
      recommendedCommands: ['/boost'],
      autoPrefixCommand: '/boost',
      recommendedMode: 'Planning Mode',
      artifactHint: 'ターミナルのエラー出力をそのまま Quote して渡すと再現精度が上がります。',
    },
    quickPrompt: `## Goal
以下の障害の根本原因を仮説反証で特定し、安全に修正してください。

## Scope, Reproduction & Logs
[症状・再現手順・エラーログ実物をここに貼付]

## Constraints
- 推測だけでパッチを当てず、コードと実測で根本原因を裏付けること
- 既存の公開API・データ互換を破壊しないこと

## Verification
1. 不具合を再現する失敗テストを先に追加する
2. 修正後、再現テストと既存テスト・型チェックの全通過を確認して報告する`,
    quickPromptNote: 'ログ実物を貼るだけで即実行',
    fields: [
      {
        key: 'goal',
        label: 'Goal（解決したい障害・到達状態）',
        type: 'textarea',
        group: '障害概要',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'scope',
        label: 'Scope & Logs（症状・再現条件・エラーログ）',
        type: 'textarea',
        group: '障害概要',
        required: true,
        outputHeading: 'Scope, Reproduction & Logs',
        qualityRole: 'scope',
      },
      {
        key: 'constraints',
        label: 'Constraints（修正範囲・互換性・調査のみか修正までか）',
        type: 'textarea',
        group: '制約',
        required: true,
        outputHeading: 'Constraints',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'verification',
        label: 'Verification（再現テスト・負荷確認コマンド）',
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
        label: '並行リクエスト時のデータ競合バグ修正記入例',
        description: '仮説の反証→失敗再現テスト→根本修正を /boost で完遂する例',
        values: {
          goal: '同時アクセス時に在庫数がマイナスになる競合状態（race condition）の根本原因を特定し、安全に修正してください。',
          scope:
            '- 関連ファイル: `@src/services/inventory.ts`, `@src/db/transactions.ts`\n- 現象: 同一商品に対して10並列で購入APIを叩くと約2割の確率で残数 -1 になる。\n- ログ: `WARN inventory_underflow productId=sku_102 remaining=-1`',
          constraints:
            '- 仮説を立てたらコードと実測で反証し、推測だけでパッチを当てないこと。\n- DBスキーマの破壊的変更や公開APIレスポンスの変更は行わないこと。',
          verification:
            '1. 10並列購入で確実に失敗する再現テストを先に追加する。\n2. 修正後、再現テストを20回連続実行して0件失敗を確認する。\n3. `npm run type-check` と `npm test` の全通過を報告する。',
        },
      },
    ],
    bestPracticeTips: [
      '単純なタイプミス修正に /boost を使うと時間がかかるため、原因不明・再現困難・設計起因の難問に絞って使うのが公式推奨です。',
    ],
    citations: [
      {
        title: 'Boost deep reasoning (/boost) | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/boost/',
        section: 'Overview',
        claim: '高難度デバッグ・競合状態・リファクタ向けに深層推論と反証ループを回す /boost。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'agy-readonly-research',
    platform: 'agy',
    categoryId: 'debug-research',
    title: '既存コードベース読み取り調査（research / @参照）',
    shortTitle: '読み取り専用コード調査',
    summary:
      '1→N で既存プロジェクトへ入った直後に、一切ファイルを編集させずアーキテクチャ・コールチェーン・変更リスクを構造化把握する。',
    tags: ['1→N', 'コード調査', 'read-only', '@メンション'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'flexible-md',
    renderer: 'agy-agent-task',
    agyGuidance: {
      recommendedMode: 'Planning Mode',
      artifactHint: '起点フォルダやエントリポイントを @ メンションで渡すと高速・正確に追えます。',
    },
    quickPrompt: `## Goal
このリポジトリに手を入れる前に、全体アーキテクチャ・主要データの流れ・テスト構成・変更時に壊れやすい依存箇所を把握したいです。

## Constraints
- 今回は調査のみ。ファイルの作成・編集・削除・依存インストールは一切行わないこと（without editing any files）
- すべての指摘に実在するファイルパスと行番号を添え、未確認事項は推測せず「未確認」と明記すること

## Expected Report Format
1. 全体構成と主要エントリポイント
2. 再利用できる既存パターン・規約
3. 変更時に注意すべき依存・技術的負債（リスク順）
4. テスト・型チェック・ビルドの実行方法と網羅ギャップ`,
    quickPromptNote: '編集不要・そのまま貼付OK（リポ自動解剖）',
    fields: [
      {
        key: 'goal',
        label: 'Goal（調査テーマ・知りたい疑問）',
        type: 'textarea',
        group: '調査内容',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'scope',
        label: 'Scope（起点ファイル・ディレクトリ @path）',
        type: 'textarea',
        group: '調査内容',
        required: true,
        outputHeading: 'Scope',
        qualityRole: 'scope',
      },
      {
        key: 'constraints',
        label: 'Constraints（編集禁止・推測禁止）',
        type: 'textarea',
        group: '制約',
        required: true,
        outputHeading: 'Constraints',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'output_format',
        label: 'Output Format（レポート構造）',
        type: 'textarea',
        group: '出力形式',
        outputHeading: 'Expected Report Format',
        qualityRole: 'output_format',
      },
    ],
    presets: [
      {
        id: 'default',
        label: '既存リポジトリの初回アーキテクチャ調査記入例',
        description: '1→N 着手前の完全リードオンリー診断例',
        values: {
          goal: '新機能追加に着手する前に、現在のルーティング・状態管理・データ定義の仕組みと、変更時に壊れやすい依存箇所を把握したい。',
          scope:
            '- 起点: `@package.json`, `@src/router/`, `@src/stores/`, `@src/views/`\n- テスト構成: `@vitest.config.ts` および `__tests__` 配下',
          constraints:
            '- 今回は調査のみ。ファイルの作成・編集・削除・依存インストールは一切行わないこと（without editing any files）。\n- すべての指摘に実在するファイルパスと行番号を根拠として明記し、未確認事項は推測せず「未確認」と書くこと。',
          output_format:
            '1. 全体構成と主要データの流れ（コールチェーン）\n2. 活かせる既存パターン・資産\n3. 変更前に直すべき不整合・技術的負債（リスク順）\n4. 現在のテスト網羅状況とギャップ',
        },
      },
    ],
    bestPracticeTips: [
      '「without editing any files」と明示することで、意図しない自動リファクタやファイル変更を防げます。',
    ],
    citations: [
      {
        title: 'How AI agents work | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/how-agents-work/',
        section: 'Subagents / Research',
        claim: '読み取り専用の調査と編集作業を分離して安全に理解を深めるパターン。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Mentions and quoting | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/at-mentions/',
        section: 'Overview',
        claim: '@ メンションで起点ファイルを直接指定し探索コストを下げる。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'agy-browser-ui-verify',
    platform: 'agy',
    categoryId: 'browser-verify',
    title: 'UI・レスポンシブ修正 ＋ 実ブラウザ視覚検証（/browser）',
    shortTitle: 'UI修正＋実ブラウザ検証 (/browser)',
    summary:
      'AGY 最大の強みである内蔵ブラウザ検証を活用し、UI修正→実画面操作→モバイル/PC確認→Consoleエラー0→Walkthroughスクショ添付まで完結させる。',
    tags: ['/browser', 'UI', 'レスポンシブ', 'E2E', 'Walkthrough'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'flexible-md',
    renderer: 'agy-browser-verify',
    agyGuidance: {
      recommendedCommands: ['/browser'],
      autoPrefixCommand: '/browser',
      recommendedMode: 'Planning Mode',
      artifactHint: '検証結果のスクリーンショットは Walkthrough Artifact でそのまま目視レビューできます。',
    },
    quickPrompt: `## Goal
現在のローカル開発サーバーを実ブラウザで開き、UI崩れ・レスポンシブ・主要操作・Console/Network エラーを検証してください。

## Browser Verification
- URL: [http://localhost:5173]
- Viewport: Desktop (1440x900) および Mobile (390x844)
- 確認項目:
  1. Desktop / Mobile 両方で横はみ出し・テキスト切れ・ボタン重なりがないこと
  2. 主要な遷移・入力・コピー/送信アクションが正常に動くこと
  3. Console エラー 0件、Network 4xx/5xx エラー 0件
  4. Desktop / Mobile の検証スクリーンショットを Walkthrough へ添付して報告すること`,
    quickPromptNote: 'URL だけ合わせれば即検証',
    fields: [
      {
        key: 'goal',
        label: 'Goal（修正・実装したいUI要件）',
        type: 'textarea',
        group: 'UI要件',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'scope',
        label: 'Scope（対象コンポーネント・CSS @path）',
        type: 'textarea',
        group: 'UI要件',
        required: true,
        outputHeading: 'Scope',
        qualityRole: 'scope',
      },
      {
        key: 'constraints',
        label: 'Constraints（維持すべきレイアウト・デザイン制約）',
        type: 'textarea',
        group: 'UI要件',
        required: true,
        outputHeading: 'Constraints',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'target_url',
        label: '検証URL（ローカルサーバー等）',
        type: 'text',
        group: 'Browser 検証条件',
        required: true,
        placeholder: 'http://localhost:5173/claude/prompts',
        qualityRole: 'metadata',
      },
      {
        key: 'viewports',
        label: '確認する Viewport サイズ',
        type: 'text',
        group: 'Browser 検証条件',
        placeholder: 'Desktop (1440x900) / Mobile (390x844)',
        qualityRole: 'metadata',
      },
      {
        key: 'browser_steps',
        label: 'ブラウザ上の操作・確認手順',
        type: 'textarea',
        group: 'Browser 検証条件',
        required: true,
        qualityRole: 'instructions',
      },
      {
        key: 'verification',
        label: '合格基準（Console・Network・Walkthrough証跡）',
        type: 'textarea',
        group: 'Browser 検証条件',
        required: true,
        qualityRole: 'verification',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'ヘッダー＆フィルタのモバイル崩れ修正記入例',
        description: '390px/1440px の実画面スクショと Console エラー0件まで自動確認する例',
        values: {
          goal: 'モバイル幅（390px）でヘッダーのナビゲーションと検索フィルタが横はみ出ししている問題を修正してください。',
          scope:
            '- 対象コンポーネント: `@src/components/layout/AppHeader.vue`, `@src/views/PromptCatalogView.vue`\n- デザイントークン: `@src/styles/tokens.css`',
          constraints:
            '- デスクトップ幅（1280px以上）の現行レイアウトと余白バランスは変えないこと。\n- 外部CSSフレームワークは導入せず既存トークンのみで調整すること。',
          target_url: 'http://localhost:5173/claude/prompts',
          viewports: 'Desktop 1440x900 および Mobile 390x844',
          browser_steps:
            '1. 開発サーバーを起動し対象URLを開く。\n2. Mobile（390px）で横スクロールが発生していないこと、プラットフォーム切替・カテゴリフィルタ・コピー操作がタップ可能であることを確認する。\n3. Desktop（1440px）でもレイアウト崩れがないことを確認する。',
          verification:
            '- Console エラー 0件、Network 4xx/5xx エラー 0件。\n- `npm run type-check` および `npm run build` が成功すること。\n- Mobile / Desktop それぞれの検証スクリーンショットを Walkthrough に添付して報告すること。',
        },
      },
    ],
    bestPracticeTips: [
      '「デスクトップ幅のレイアウトは変えない」のような Negative Constraints と「390px・Consoleエラー0」という客観基準の組み合わせが最強です。',
    ],
    citations: [
      {
        title: 'Browser command (/browser) | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/commands/browser/',
        section: 'Overview',
        claim: '実ブラウザでの操作・DOM/Console/Network検証とスクリーンショット証跡取得。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Prompting and instructions | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/prompting/',
        section: 'Four parts of an effective prompt',
        claim: 'プロンプト末尾に実行可能なブラウザ確認・検証条件を配置する推奨習慣。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'agy-goal-autonomous',
    platform: 'agy',
    categoryId: 'build-autonomous',
    title: '長期・複数ステップ目標の自律完遂（/goal）',
    shortTitle: '長期目標の自律完遂 (/goal)',
    summary:
      'テストカバレッジ改善・型エラー一掃・段階マイグレーションなど、客観的な完了証拠（Evidence）を満たすまで粘り強くやり切らせる /goal テンプレート。',
    tags: ['/goal', '自律完遂', 'リファクタ', 'マイグレーション', '1→N'],
    difficulty: 'intermediate',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'flexible-md',
    renderer: 'agy-agent-task',
    agyGuidance: {
      recommendedCommands: ['/goal'],
      autoPrefixCommand: '/goal',
      recommendedMode: 'Orchestrator',
      artifactHint: '完了証拠（Evidence）を機械判定できるコマンドで定義すると自律精度が上がります。',
    },
    quickPrompt: `## Goal
[達成したい最終状態を1〜2文で記載]

## Constraints
- \`any\` / \`@ts-ignore\` でエラーを握り潰さないこと
- 既存テストをスキップ・削除してグリーンにしないこと

## Completion Evidence (Verification)
以下すべてが exit code 0 で通過した実行ログを完了証拠として提示すること：
1. 型チェック（例: \`npm run type-check\`）
2. Lint（例: \`npx eslint .\`）
3. ユニットテスト全件（例: \`npm run test:unit -- --run\`）
4. 本番ビルド（例: \`npm run build\`）`,
    quickPromptNote: 'Goal の1行だけ埋めて即実行',
    fields: [
      {
        key: 'goal',
        label: 'Goal（達成したい最終状態）',
        type: 'textarea',
        group: '最終目標',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'scope',
        label: 'Scope（対象パッケージ・ファイル境界）',
        type: 'textarea',
        group: '対象範囲',
        required: true,
        outputHeading: 'Scope',
        qualityRole: 'scope',
      },
      {
        key: 'constraints',
        label: 'Constraints（守るべき不変条件・禁止事項）',
        type: 'textarea',
        group: '制約',
        required: true,
        outputHeading: 'Constraints',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'verification',
        label: 'Completion Evidence（客観的な完了証拠）',
        type: 'textarea',
        group: '完了証拠',
        required: true,
        outputHeading: 'Completion Evidence (Verification)',
        qualityRole: 'verification',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'SSOT移行＆全テストグリーン達成の記入例',
        description: '客観的な完了ゲートを定めて自律完遂させる /goal 例',
        values: {
          goal: '散在しているルート・ストア・設定ファイルのカテゴリ定義を単一レジストリ（SSOT）へ統合し、すべての型チェック・lint・単体テスト・ビルドがエラー0で通る状態まで完遂してください。',
          scope:
            '- 対象: `src/router/`, `src/stores/`, `src/data/`, `src/views/`\n- 既存の公開URLパスはリダイレクトで互換維持する。',
          constraints:
            '- `any` 型や `@ts-ignore` で型エラーを握り潰さないこと。\n- 既存テストをスキップ・削除してグリーンにしないこと。\n- 新しい外部依存を追加しないこと。',
          verification:
            '以下すべてが exit code 0 で通る実行ログを証拠として提示すること：\n1. `npm run type-check`\n2. `npm run lint`\n3. `npm run test:unit -- --run`（整合性テスト含む）\n4. `npm run build`',
        },
      },
    ],
    bestPracticeTips: [
      '/goal では「うまく動かす」ではなく「exit code 0 で全コマンド通過＋@ts-ignore 禁止」のようにズルできない客観証拠を書くのがコツです。',
    ],
    citations: [
      {
        title: 'Goal command (/goal) | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/commands/goal/',
        section: 'Overview',
        claim: '明確な最終ゴールと客観的な完了証拠を与えて複数ステップを自律完遂させる /goal。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
]
