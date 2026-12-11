import type { PromptTemplate } from '@/types/prompt'
import { VERIFIED_DATE } from '@/data/platforms'

export const agyPlanningAndReviewTemplates: PromptTemplate[] = [
  {
    id: 'plan-grill-me',
    platform: 'agy',
    categoryId: 'planning-review',
    title: '曖昧要件の設計壁打ち〜実装計画（/plan /grill-me）',
    shortTitle: '設計壁打ち〜計画 (/plan /grill-me)',
    summary:
      '0→1 の要件の穴を /grill-me の1問1答で潰し、必ず承認待ち停止する Implementation Plan Artifact を作成する AGY の王道入口。',
    tags: ['0→1', '/plan', '/grill-me', 'Implementation Plan', '設計'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'flexible-md',
    renderer: 'agy-agent-task',
    counterpartId: { platform: 'claude', id: 'spec-interview' },
    agyGuidance: {
      recommendedCommands: ['/plan', '/grill-me'],
      autoPrefixCommand: '/plan /grill-me',
      recommendedMode: 'Planning Mode',
      artifactHint: '生成された Implementation Plan にインラインコメントを付けて微調整してから承認できます。',
    },
    quickPrompt: `## Goal
このプロジェクトで次に実装したい機能について、要件の曖昧さや設計上の分岐点を壁打ちし、承認可能な Implementation Plan を作成してください。

## Scope & Context
現在のリポジトリ構成を先に確認したうえで、まず私に目的・対象・制約を質問してください。

## Constraints
- Implementation Plan の承認が出るまで既存コードは一切編集しないこと
- 1ターンにつき質問は2〜3問に絞り、推奨案付きの選択肢で質問すること`,
    quickPromptNote: '編集不要・そのまま貼付OK（質問から開始）',
    fields: [
      {
        key: 'goal',
        label: 'Goal（達成したいアウトカム）',
        type: 'textarea',
        group: 'ゴールと対象',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'scope',
        label: 'Scope（対象領域・参照ファイル @path）',
        type: 'textarea',
        group: 'ゴールと対象',
        required: true,
        outputHeading: 'Scope & Context',
        qualityRole: 'scope',
      },
      {
        key: 'open_questions',
        label: '特に詰めたい論点（任意）',
        type: 'textarea',
        group: '壁打ち観点',
        outputHeading: 'Key Decisions to Resolve',
        qualityRole: 'context',
      },
      {
        key: 'constraints',
        label: 'Constraints（変更禁止・承認前ルール）',
        type: 'textarea',
        group: '制約',
        outputHeading: 'Constraints',
        qualityRole: 'negative_constraints',
      },
    ],
    presets: [
      {
        id: 'default',
        label: '新機能の要件壁打ち→Implementation Plan記入例',
        description: 'コード変更前に設計合意を取る 0→1 スタート例',
        values: {
          goal: '既存Webアプリに「ロール別アクセス制御（Admin / Editor / Viewer）」を安全に導入するための実装計画を固めたい。',
          scope:
            '対象リポジトリの認証・ルーティング周辺（`@src/router/index.ts`, `@src/stores/`）を調査したうえで計画を作成してください。',
          open_questions:
            '- 権限情報の保持方法（JWTクレーム vs DB都度照会）\n- 未認可アクセス時の画面遷移とAPIステータスコード\n- 既存ユーザーデータの移行手順',
          constraints:
            '- Implementation Plan の承認が出るまで既存コードは一切編集しないこと。\n- 1回につき質問を2〜3問に絞り、推奨案を添えて選択肢で質問すること。\n- 既存の認証ライブラリは変更しないこと。',
        },
      },
    ],
    bestPracticeTips: [
      '/plan を明示すると Plan Review Policy に関わらず必ず承認待ちで停止するため、意図しない先行編集を防げます。',
      '出来上がった Implementation Plan に Google ドキュメント感覚でコメントを付けて軌道修正できます。',
    ],
    citations: [
      {
        title: 'Grill me command (/grill-me) | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/commands/grill-me/',
        section: 'Overview',
        claim: '設計上の判断を対話インタビューで詰めてから計画を作る公式スラッシュコマンド。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Implementation plan | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/implementation-plan/',
        section: 'Overview',
        claim: 'Implementation Plan Artifact にインラインコメントでフィードバックし合意形成する。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'plan-adversarial-review',
    platform: 'agy',
    categoryId: 'planning-review',
    title: 'Implementation Plan / 設計書の敵対レビュー（Critic）',
    shortTitle: '実装計画・設計書の敵対レビュー',
    summary:
      '作成した Implementation Plan や設計書を「実装させず批判的レビュアー（Critic）」として攻撃し、手戻り・障害点・仕様漏れを事前に潰す人気プロンプト。',
    tags: ['敵対レビュー', '設計書レビュー', 'Implementation Plan', 'Critic', '人気'],
    difficulty: 'intermediate',
    artifactKind: 'prompt',
    provenance: 'popular-with-official-principles',
    provenanceNote:
      '人気の Critic（敵対レビュー）パターンを、AGY 公式の読み取り専用制約・Artifact参照・明確な検証出力仕様に最適化。',
    formatPolicy: 'flexible-md',
    renderer: 'agy-agent-task',
    counterpartId: { platform: 'claude', id: 'design-doc-adversarial-review' },
    agyGuidance: {
      recommendedMode: 'Planning Mode',
      artifactHint: '計画 Artifact や docs/ 内の設計書を @ メンションで直接渡せます。',
    },
    quickPrompt: `## Goal
現在の Implementation Plan（または指定設計書）について、実装着手前に「前提の穴・実コードとの矛盾・障害リスク・検証不足」を敵対的レビュアー（Critic）視点で洗い出してください。

## Scope & Inputs
- 対象計画: 現在の Implementation Plan Artifact（または \`@path/to/spec.md\`）
- 突合対象: 計画内で言及されている既存ファイルおよび関連テスト

## Constraints
- 今回はレビューのみ。リポジトリ内のファイルは一切編集しないこと（without editing any files）
- 文体の好みは除外し、実装失敗や本番障害に繋がる論点に集中すること

## Verification
すべての指摘に「計画内の該当箇所」と「実コードの file:line」を根拠として添え、Blocker / High / Medium 別の修正チェックリストを返してください。`,
    quickPromptNote: 'そのまま貼付OK（現在の計画 Artifact を実コードと突合）',
    fields: [
      {
        key: 'goal',
        label: 'Goal（レビュー目的）',
        type: 'textarea',
        group: '対象と目的',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'scope',
        label: 'Scope（対象の設計書・関連コード @path）',
        type: 'textarea',
        group: '対象と目的',
        required: true,
        outputHeading: 'Scope & Inputs',
        qualityRole: 'scope',
      },
      {
        key: 'constraints',
        label: 'Constraints（編集禁止・批判基準）',
        type: 'textarea',
        group: '制約',
        required: true,
        outputHeading: 'Constraints',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'verification',
        label: 'Verification（計画の妥当性を裏付けるチェック項目）',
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
        label: '実装前の Implementation Plan 敵対監査記入例',
        description: '実コードと突き合わせて計画の矛盾・見落としを炙り出す例',
        values: {
          goal: '実装着手前に、現在の Implementation Plan の前提の穴・既存コードとの矛盾・障害リスク・検証不足を敵対的レビュアー（Critic）視点で徹底的に洗い出してください。',
          scope:
            '- 対象計画: `@docs/implementation-plan.md`（または現在の Implementation Plan Artifact）\n- 突合対象コード: 計画内で言及されている既存ファイルおよび関連テスト一式',
          constraints:
            '- 今回はレビューのみ。リポジトリ内のファイルは一切編集しないこと（without editing any files）。\n- 計画を好意的に補完せず、「実コードと矛盾する箇所」「暗黙の前提が崩れるケース」「エッジケース抜け」を証拠付きで指摘すること。\n- 好みの文体指摘は省き、実装失敗や本番障害に繋がる論点に集中すること。',
          verification:
            '- すべての指摘に「計画内の該当箇所」と「実コードのファイルパス・行番号」を根拠として添えること。\n- 致命度（Blocker / High / Medium）ごとに「壊れるシナリオ」と「計画修正案」を提示し、最後に実装着手前の修正チェックリストをまとめること。',
        },
      },
    ],
    bestPracticeTips: [
      'AGY は実リポジトリのファイルを直接読めるため、「計画書と実コードの矛盾を突き合わせる」指示がチャット単体より圧倒的に効きます。',
    ],
    citations: [
      {
        title: 'Prompting and instructions | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/prompting/',
        section: 'Four parts of an effective prompt / Negative constraints',
        claim: '編集禁止制約・対象参照・客観的根拠の明示で安全な調査レビューを実現。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Teamwork agent teams | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/teamwork/',
        section: 'Independent verification',
        claim: '作成側とは独立した批判的ゲート（Critic / Auditor）による検証思想。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'pr-adversarial-review',
    platform: 'agy',
    categoryId: 'planning-review',
    title: 'PR・差分の敵対コードレビュー＆テスト検証（/diff＋Critic）',
    shortTitle: 'PR差分の敵対レビュー (/diff)',
    summary:
      '/diff やブランチ差分に対し、コードを読むだけでなく実際にテスト・型チェックを走らせた証拠付きでバグ・セキュリティ・回帰を監査する。',
    tags: ['敵対レビュー', '/diff', 'PRレビュー', 'セキュリティ', '人気'],
    difficulty: 'intermediate',
    artifactKind: 'prompt',
    provenance: 'popular-with-official-principles',
    provenanceNote:
      '敵対コードレビュー実践パターンに、AGY 公式の /diff・実コマンド検証・編集禁止制約を統合。',
    formatPolicy: 'flexible-md',
    renderer: 'agy-agent-task',
    counterpartId: { platform: 'claude', id: 'code-adversarial-review' },
    agyGuidance: {
      recommendedCommands: ['/diff'],
      recommendedMode: 'Planning Mode',
    },
    quickPrompt: `## Goal
現在ブランチの変更差分（\`git diff main...HEAD\` および未コミット変更）を敵対的レビュアーとして監査し、バグ・回帰・セキュリティ欠陥・テスト不足を証拠付きで報告してください。

## Constraints
- ファイルを編集せずレポートのみ返すこと（without editing any files）
- スタイルの好みは除外し、正確性・境界値・認可/セキュリティ・互換性破壊に集中すること

## Verification
1. まずプロジェクトの型チェックと単体テストを実行して機械チェック結果を確認する
2. 各指摘に \`file:line\`・深刻度（Critical/High/Medium）・壊れるシナリオ・修正案を添え、Merge Ready / Request Changes を判定する`,
    quickPromptNote: '編集不要・そのまま貼付OK（現在の差分を機械検証付き監査）',
    fields: [
      {
        key: 'goal',
        label: 'Goal（監査対象と目的）',
        type: 'textarea',
        group: '対象',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'scope',
        label: 'Scope（対象ブランチ・差分・仕様）',
        type: 'textarea',
        group: '対象',
        required: true,
        outputHeading: 'Scope & Inputs',
        qualityRole: 'scope',
      },
      {
        key: 'constraints',
        label: 'Constraints（編集禁止・レビュー観点）',
        type: 'textarea',
        group: '制約',
        required: true,
        outputHeading: 'Constraints',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'verification',
        label: 'Verification（証拠となる機械チェック・報告形式）',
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
        label: 'マージ前の敵対PRレビュー記入例',
        description: 'テスト実行結果＋批判的コード監査でマージ可否を判定する例',
        values: {
          goal: '現在ブランチの変更差分を敵対的レビュアーとして監査し、バグ・回帰・セキュリティ欠陥・テスト漏れを証拠付きで報告してください。',
          scope:
            '- 対象差分: `git diff main...HEAD`（または `/diff` で確認できる未コミット差分）\n- 変更意図: 新規APIエンドポイントとフロントエンド連携の追加',
          constraints:
            '- ファイルを自動修正せずレポートのみ返すこと（without editing any files）。\n- 命名の好みなどスタイル指摘は除外し、正確性・境界値・認可/セキュリティ・互換性破壊・テスト不足に集中すること。',
          verification:
            '1. まず `npm run type-check` と `npm run test:unit -- --run` を実行して機械チェック結果を確認する。\n2. 各指摘に `file:line`・深刻度（Critical/High/Medium）・再現シナリオ・修正案・不足テストケースを記載する。\n3. 最後に Merge Ready / Request Changes の判定を明示する。',
        },
      },
    ],
    bestPracticeTips: [
      '機械チェック（type-check / test）を最初に走らせることで、人間の目視前に確実な証拠を揃えられます。',
    ],
    citations: [
      {
        title: 'Diff command (/diff) - Antigravity CLI',
        url: 'https://antigravity.google/docs/cli/commands/diff/',
        section: 'Overview',
        claim: '/diff を起点とした変更差分の監査フロー。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Prompting and instructions | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/prompting/',
        section: 'Four parts of an effective prompt',
        claim: '検証ステップの明示による客観的な完了証明。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'agy-four-part-build',
    platform: 'agy',
    categoryId: 'build-autonomous',
    title: '王道4要素 機能実装（Goal / Scope / Constraints / Verification）',
    shortTitle: '王道4要素 機能実装',
    summary:
      'Antigravity 公式ガイドの「Good prompting is clear technical writing」をそのまま形にした、最も失敗しない標準実装プロンプト。',
    tags: ['王道4要素', '0→1', '1→N', 'Planning Mode', '実装'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'flexible-md',
    renderer: 'agy-agent-task',
    counterpartId: { platform: 'claude', id: 'claude-code-verified-build' },
    agyGuidance: {
      recommendedMode: 'Planning Mode',
      artifactHint: '複数ファイル変更は Planning Mode、1〜2ファイルの小修正は Fast Mode に切り替えて使えます。',
    },
    quickPrompt: `## Goal
[実装したい機能・修正後の振る舞いを1〜2文で記載]

## Scope and Inputs
- 対象ファイル: [@path/to/target]（任意）

## Constraints
- 新しい外部依存パッケージを追加しないこと
- 対象外の既存仕様・公開APIには触れないこと

## Verification
1. 変更に対する正常系・境界値のユニットテストを追加する
2. プロジェクトの型チェック・テスト・ビルドを実行し、全通過を確認して結果を報告する`,
    quickPromptNote: '[] の1〜2箇所だけ置換して即実行',
    fields: [
      {
        key: 'goal',
        label: 'Goal（達成したい具体的成果）',
        type: 'textarea',
        group: '1. Goal',
        required: true,
        outputHeading: 'Goal',
        qualityRole: 'goal',
      },
      {
        key: 'scope',
        label: 'Scope and Inputs（編集・再利用するファイル @path）',
        type: 'textarea',
        group: '2. Scope',
        required: true,
        outputHeading: 'Scope and Inputs',
        qualityRole: 'scope',
        helpText: '@メンションで対象ファイルを指定すると探索コストと誤改変が減ります。',
      },
      {
        key: 'constraints',
        label: 'Constraints（Negative Constraints：禁止事項・触らない箇所）',
        type: 'textarea',
        group: '3. Constraints',
        required: true,
        outputHeading: 'Constraints',
        qualityRole: 'negative_constraints',
      },
      {
        key: 'verification',
        label: 'Verification（末尾に置く実行可能検証コマンド）',
        type: 'textarea',
        group: '4. Verification',
        required: true,
        outputHeading: 'Verification',
        qualityRole: 'verification',
        helpText: 'レンダラーが自動でプロンプトの最末尾へ配置します。',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'APIレート制限実装の記入例（公式例ベース）',
        description: '4要素＋Negative Constraints＋テスト検証を満たす手本例',
        values: {
          goal: '`/api/export` エンドポイントにバースト制御とウィンドウリセット付きのレート制限を追加してください。上限超過時は HTTP 429 と `Retry-After` ヘッダー付き JSON を返すこと。',
          scope:
            '- 編集対象: `@src/routes/export.ts`\n- 再利用する既存ヘルパー: `@src/lib/limiter.ts`\n- テスト配置先: `src/routes/__tests__/export.test.ts`',
          constraints:
            '- 新しい npm 依存パッケージは追加しないこと。\n- DBマイグレーションや他エンドポイントのレスポンス形式には一切触れないこと。\n- 既存の正常系レスポンススキーマを厳守すること。',
          verification:
            '1. バースト上限超過・ウィンドウリセット・正常系のユニットテストを追加する。\n2. `npm run type-check` と `npm test` を実行し、全テスト通過を確認してから結果を報告する。',
        },
      },
    ],
    bestPracticeTips: [
      '公式の4習慣：①Negative Constraints 明示、②カスタム形式は短い具体例を1つ、③末尾に実行可能検証コマンド、④脱線したら早期に Stop→Revert。',
    ],
    citations: [
      {
        title: 'Prompting and instructions | Google Antigravity Docs',
        url: 'https://antigravity.google/docs/learn/prompting/',
        section: 'Four parts of an effective prompt',
        claim: 'Goal / Scope and inputs / Constraints / Verification の4要素公式フレームワーク。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
]
