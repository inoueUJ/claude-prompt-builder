import type { PromptTemplate } from '@/types/prompt'
import { VERIFIED_DATE } from '@/data/platforms'

export const claudeReviewAndSpecTemplates: PromptTemplate[] = [
  {
    id: 'spec-interview',
    platform: 'claude',
    categoryId: 'review-spec',
    title: '仕様・企画の壁打ち（インタビュー駆動 → SPEC.md）',
    shortTitle: '仕様インタビュー → SPEC.md',
    summary:
      'いきなり実装させず、Claude に質問役を任せてエッジケース・非対象範囲を詰め、実装に耐える SPEC.md を作る 0→1 王道プロンプト。',
    tags: ['0→1', 'SPEC.md', 'インタビュー', '要件定義', 'Claude Code'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'flexible-md',
    renderer: 'claude-xml',
    counterpartId: { platform: 'agy', id: 'plan-grill-me' },
    claudeGuidance: {
      structureLabel: 'Markdown 既定（XML 切替可）',
      recommendedEffort: 'high',
      adaptiveThinkingNote: '要件の抜け漏れ検出に Adaptive Thinking（effort: high）が有効です。',
    },
    quickPrompt: `今はコードを書かないでください。これから作りたい機能の仕様を固めるインタビューを行ってください。

## 進め方
1. まず目的・対象ユーザー・今回やらないこと（Non-goals）を私に確認してください。
2. 1ターンにつき質問は3問以内とし、可能な限り推奨案付きの選択肢（A/B/C）で尋ねてください。
3. エッジケース・失敗時の挙動・受け入れ検証基準まで合意できたら、実装に使える SPEC.md 形式でまとめてください。`,
    quickPromptNote: '編集不要・そのまま貼付OK（質問から開始）',
    fields: [
      {
        key: 'context',
        label: '作りたいもの・背景（1段落）',
        type: 'textarea',
        group: 'ゴールと前提',
        required: true,
        outputTag: 'context',
        outputHeading: 'Context',
        qualityRole: 'context',
        placeholder: '作りたいアプリや機能の概要、対象ユーザー、解決したい課題',
        helpText: '背景（Why）を先に伝えると、的確な掘り下げ質問が返ってきます。',
      },
      {
        key: 'known_constraints',
        label: '現時点で決まっている技術・制約',
        type: 'textarea',
        group: 'ゴールと前提',
        outputTag: 'constraints',
        outputHeading: 'Constraints',
        qualityRole: 'constraints',
        placeholder: '技術スタック、予算、納期、使わないもの等',
      },
      {
        key: 'instructions',
        label: 'インタビュー進め方と最終成果物',
        type: 'textarea',
        group: '進行ルール',
        required: true,
        outputTag: 'instructions',
        outputHeading: 'Instructions',
        qualityRole: 'instructions',
        placeholder: '1回につき質問を3問以内に絞り、合意できたら SPEC.md を出力する等',
      },
      {
        key: 'output_format',
        label: '最終 SPEC.md の必須セクション',
        type: 'textarea',
        group: '出力形式',
        outputTag: 'output_format',
        outputHeading: 'Output Format',
        qualityRole: 'output_format',
        placeholder: '目的・Non-goals・ユーザーフロー・データモデル・エラー処理・検証基準',
      },
    ],
    presets: [
      {
        id: 'default',
        label: '新規Webアプリ機能の記入例',
        description: '0→1で新規機能を作る前のインタビュー＆SPEC.md生成例',
        values: {
          context:
            'チーム内で利用する社内ナレッジ検索ツールに「タグ別の更新通知機能」を追加したい。メンバーが重要な仕様変更を見落とす課題がある。',
          known_constraints:
            '- 既存スタック: TypeScript + React + PostgreSQL\n- 初期リリースはメールまたはSlack Webhook通知のみ\n- 認証基盤は既存の社内SSOを流用',
          instructions:
            '今はコードを書かないでください。\nまず私に仕様を固めるためのインタビューを行ってください。\n1. 1回のターンにつき重要度の高い質問を3問以内で、可能な限り選択肢（A/B/C）付きで質問してください。\n2. 技術実装の細部だけでなく、エッジケース・権限制御・非対象範囲（Non-goals）・失敗時の挙動も確認してください。\n3. 十分な情報が揃ったら、最終確認のうえで SPEC.md 形式で仕様書を出力してください。',
          output_format:
            '合意後の最終出力（SPEC.md）には以下を含めること:\n- 目的と解決する課題\n- スコープと Non-goals（今回やらないこと）\n- ユーザーフローと主要画面/API\n- データモデルとエッジケース\n- 完了・受け入れ基準（検証コマンド含む）',
        },
      },
    ],
    bestPracticeTips: [
      '「今はコードを書かない」と明示することで、最新Claudeの文字通りの指示解釈を活かして設計に集中させられます。',
      'SPEC.md が完成したら /clear で新しいセッションを開き、SPEC.md を参照させて実装するとコンテキスト品質が最高になります。',
    ],
    citations: [
      {
        title: 'Best practices for Claude Code',
        url: 'https://code.claude.com/docs/en/best-practices',
        section: 'Tell Claude what it can\'t see > Brainstorm with Claude first',
        claim: '曖昧な開発は先にインタビューさせて SPEC.md を作成し、新規セッションで実装する流れを公式推奨。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Prompting best practices',
        url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices',
        section: 'Be clear and direct',
        claim: '背景（Why）と明確な行動境界（提案・質問に留めるか実行するか）を示すと精度が上がる。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'design-doc-adversarial-review',
    platform: 'claude',
    categoryId: 'review-spec',
    title: '設計書・PRD・計画の敵対レビュー（Red-Team / Pre-mortem）',
    shortTitle: '設計書・PRD 敵対レビュー',
    summary:
      '設計書や実装計画の「甘い前提・隠れた障害点・運用破綻」を、意図的に批判的なシニアアーキテクト視点で容赦なく炙り出す人気プロンプト。',
    tags: ['敵対レビュー', '設計書レビュー', 'PRD', 'Pre-mortem', '人気'],
    difficulty: 'intermediate',
    artifactKind: 'prompt',
    provenance: 'popular-with-official-principles',
    provenanceNote:
      '人気実践パターン（Red-Team / Pre-mortem レビュー）を、生 Markdown 設計書貼付時の構造衝突を防ぐ XML 境界と明確な報告基準で構造化。',
    formatPolicy: 'xml-recommended',
    renderer: 'claude-xml',
    counterpartId: { platform: 'agy', id: 'plan-adversarial-review' },
    claudeGuidance: {
      structureLabel: 'XML 推奨（生設計書の境界衝突を防止）',
      recommendedEffort: 'xhigh',
      adaptiveThinkingNote: '設計の盲点や障害シナリオの網羅に高めの effort が効果的です。',
    },
    quickPrompt: `<design_document>
[ここに設計書・SPEC.md・PRD の本文を貼り付け]
</design_document>

<instructions>
本番運用とセキュリティ監査の経験が豊富な敵対的レビュアーとして、この設計を承認する前に「本番で壊れる理由」を網羅的に洗い出してください。
1. 暗黙の危険な前提（冪等性・重複・順序逆転・タイムアウト等）
2. 障害時のデータ不整合・リカバリ欠如
3. 認証・認可・入力検証などのセキュリティ欠陥
4. Pre-mortem：半年後に大障害が起きたとしたら最も可能性が高い原因トップ3
</instructions>

<constraints>
- お世辞や文体指摘は省き、設計書内の記述を根拠として引用すること
- 設計書に記載がなく判断できない事項は推測せず「確認が必要な未定義事項」として列挙すること
</constraints>`,
    quickPromptNote: '設計書本文を貼るだけで即実行',
    fields: [
      {
        key: 'role',
        label: 'レビュアーの視点・立場',
        type: 'text',
        group: 'レビュー設定',
        required: true,
        outputTag: 'role',
        outputHeading: 'Reviewer Role',
        qualityRole: 'context',
        placeholder: 'プロダクション障害対応とセキュリティ監査の経験豊富なシニアアーキテクト',
      },
      {
        key: 'design_doc',
        label: 'レビュー対象の設計書・PRD・計画',
        type: 'textarea',
        group: 'レビュー対象',
        required: true,
        outputTag: 'design_document',
        outputHeading: 'Design Document',
        qualityRole: 'input',
        rows: 5,
        placeholder: '設計書・アーキテクチャ案・SPEC.md の本文や抜粋を貼り付け',
      },
      {
        key: 'review_criteria',
        label: '攻撃する観点（チェック軸）',
        type: 'textarea',
        group: 'レビュー設定',
        required: true,
        outputTag: 'instructions',
        outputHeading: 'Review Criteria',
        qualityRole: 'instructions',
        placeholder: '前提の穴、障害時の挙動、セキュリティ、データ整合性、スケール限界、運用コスト',
      },
      {
        key: 'constraints',
        label: '報告基準・除外事項',
        type: 'textarea',
        group: '制約・出力',
        outputTag: 'constraints',
        outputHeading: 'Constraints',
        qualityRole: 'constraints',
        placeholder: 'お世辞や表現の細かい指摘は省き、根拠と具体的な修正案を必ず添える',
      },
      {
        key: 'output_format',
        label: '出力形式',
        type: 'textarea',
        group: '制約・出力',
        outputTag: 'output_format',
        outputHeading: 'Output Format',
        qualityRole: 'output_format',
        placeholder: '致命度（Blocker / High / Medium）別の指摘表＋Pre-mortem（半年後に失敗するシナリオ3つ）',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'アーキテクチャ設計書の敵対レビュー記入例',
        description: '実装前に設計の致命的欠陥と運用リスクを洗い出す例',
        values: {
          role: '大規模本番運用とセキュリティ監査の経験が豊富なシニアスタッフエンジニア（敵対的レビュアー）',
          design_doc:
            '【設計概要】決済Webhookを受信し、Node.js APIからPostgreSQLへ注文確定を書き込み、完了メールを同期送信する。\n【前提】Webhookは1回だけ届く想定。失敗時はクライアントが再送ボタンを押す。',
          review_criteria:
            'この設計を承認する前に「本番で壊れる理由」を徹底的に見つけてください。\n以下の観点で網羅的に検証してください：\n1. 暗黙の危険な前提（重複実行・冪等性・順序逆転・タイムアウト等）\n2. 障害時のデータ不整合とリカバリ手順の欠如\n3. セキュリティ・認証・認可・入力検証の穴\n4. スケール・コスト・運用保守上のボトルネック\n5. Pre-mortem：この設計のままリリースして半年後に大障害が起きたとしたら、最も可能性の高い原因トップ3',
          constraints:
            '- お世辞や前置きは省き、客観的かつ率直に指摘してください。\n- 推測に基づく一般論ではなく、設計書内の具体的な記述を引用して根拠を示してください。\n- 文体の好みなど些細な指摘は除外し、設計判断に影響する問題に集中してください。\n- 設計書に記載がないため判断できない事項は「確認が必要な未定義事項」として列挙してください。',
          output_format:
            '1. 致命度別（Blocker / High / Medium）の指摘リスト（対象箇所・何が壊れるか・具体的な代替設計案）\n2. Pre-mortem シナリオ 3選\n3. 実装着手前に必ず埋めるべき未定義事項チェックリスト',
        },
      },
    ],
    bestPracticeTips: [
      '貼り付ける設計書に `#` 見出しやコードブロックが含まれるため、構造衝突を防ぐ XML 形式を既定にしています（MD へも切替可）。',
      '曖昧に「重要なものだけ」と書かず「文体指摘は除外・設計判断に影響する問題を網羅」と明示すると Recall 低下を防げます。',
    ],
    citations: [
      {
        title: 'Prompting Claude Opus 4.8',
        url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-4-8',
        section: 'Code review recall',
        claim: '曖昧な絞り込みを避け、明確な報告基準を示すことで欠陥検出の Recall 低下を防ぐ。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Reduce hallucinations',
        url: 'https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations',
        section: 'Allow Claude to say "I don\'t know" / Quote evidence',
        claim: '原文の根拠引用と未定義事項の明示により推測による誤指摘を抑える。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'code-adversarial-review',
    platform: 'claude',
    categoryId: 'review-spec',
    title: 'コードの敵対レビュー（Fresh-Eyes / バグ・セキュリティ網羅）',
    shortTitle: 'コード敵対レビュー',
    summary:
      '実装者の思い込み（エコーチェンバー）を断ち切り、別コンテキストの批判的レビュアー視点でバグ・回帰・セキュリティ欠陥を証拠付きで検出する。',
    tags: ['敵対レビュー', 'コードレビュー', 'セキュリティ', 'PR', '人気'],
    difficulty: 'intermediate',
    artifactKind: 'prompt',
    provenance: 'official',
    provenanceNote:
      'Anthropic公式ブログの adversarial-review スキル思想と Claude Code 公式の Spec 突合レビュー＋Opus 4.8 Recall 対策を統合。',
    formatPolicy: 'flexible-md',
    renderer: 'claude-xml',
    counterpartId: { platform: 'agy', id: 'pr-adversarial-review' },
    claudeGuidance: {
      structureLabel: 'Markdown 既定（XML 切替可）',
      recommendedEffort: 'high',
      adaptiveThinkingNote: '新しいセッション（/clear 後）または別サブエージェントで実行すると最も効果的です。',
    },
    quickPrompt: `## Target
現在のブランチ差分（\`git diff main...HEAD\` および未コミット変更）を、実装者の前提を信用しない敵対的コードレビュアーとして監査してください。今はファイルを編集せずレポートのみ返してください。

## Review Focus
1. 仕様漏れ・境界値・null/空配列・競合状態などの正確性バグ
2. 認証・認可・インジェクション・機密情報漏洩などのセキュリティ欠陥
3. 既存挙動の破壊（後方互換・型・エラー処理）と異常系テストの不足
※ 純粋な命名の好みやスタイル指摘は除外し、不具合に繋がる問題を漏れなく報告すること。

## Output Format
各指摘に [Critical/High/Medium]・\`file:line\`・壊れるシナリオ・修正案を添え、最後に Approve / Request Changes を1行で判定してください。`,
    quickPromptNote: '編集不要・そのまま貼付OK（現在の git diff を監査）',
    fields: [
      {
        key: 'spec_or_intent',
        label: '変更の目的・参照仕様（@SPEC.md 等）',
        type: 'textarea',
        group: 'レビュー対象',
        required: true,
        outputTag: 'intent',
        outputHeading: 'Intent & Spec',
        qualityRole: 'context',
        placeholder: 'このPR/変更が達成すべき仕様と、壊してはいけない既存挙動',
      },
      {
        key: 'target_diff',
        label: '対象ファイル・差分（または git diff 指示）',
        type: 'textarea',
        group: 'レビュー対象',
        required: true,
        outputTag: 'target',
        outputHeading: 'Target Diff',
        qualityRole: 'input',
        placeholder: 'git diff main...HEAD を確認、または該当コードを貼り付け',
      },
      {
        key: 'instructions',
        label: '敵対レビュー観点',
        type: 'textarea',
        group: 'レビュー方針',
        required: true,
        outputTag: 'instructions',
        outputHeading: 'Review Criteria',
        qualityRole: 'instructions',
        placeholder: 'バグ・エッジケース・競合・認可漏れ・テスト不足を根拠付きで網羅',
      },
      {
        key: 'output_format',
        label: '出力フォーマット',
        type: 'textarea',
        group: '出力形式',
        outputTag: 'output_format',
        outputHeading: 'Output Format',
        qualityRole: 'output_format',
        placeholder: 'ファイル:行番号 / 深刻度 / 確信度 / 再現シナリオ / 修正案',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'PR差分のFresh-Eyes敵対コードレビュー記入例',
        description: '実装後の差分を別コンテキストで厳しく監査する例',
        values: {
          spec_or_intent:
            'ユーザー招待API（POST /api/invitations）の追加。既存メンバーの権限昇格や期限切れトークンの再利用を確実に防ぐ必要がある。',
          target_diff:
            '現在のブランチ差分（git diff main...HEAD）および追加されたテストファイルを対象としてください。今はファイルを編集せず、レポートのみ返してください。',
          instructions:
            '実装者の前提を一切信用しない「敵対的コードレビュアー」として差分を監査してください。\n1. 仕様漏れ・境界値・null/空配列・タイムゾーン・競合状態（race condition）\n2. 認証・認可・インジェクション・機密情報漏洩などのセキュリティ欠陥\n3. 既存挙動の破壊（後方互換・型・エラーハンドリング）\n4. テストが通るだけで本質的な異常系を検証できていない箇所\n※ 純粋な命名の好みやフォーマット指摘は除外し、不具合・リスクに繋がる問題を漏れなく報告してください。',
          output_format:
            '各指摘を以下の形式で一覧化してください：\n- [深刻度: Critical / High / Medium] [確信度: High / Medium]\n- 箇所: `ファイルパス:行番号`\n- 壊れるシナリオ（どう入力/操作すると失敗するか）\n- 具体的な修正案と追加すべきテストケース\n最後に「マージ可否判定（Approve / Request Changes）」を1行で明記してください。',
        },
      },
    ],
    bestPracticeTips: [
      '「今はファイルを編集せずレポートのみ返す」と明示すると、不要な勝手修正を防げます。',
      'Claude Code では実装と同じセッションではなく、/clear 後または別サブエージェントで実行するとエコーチェンバーを防げます。',
    ],
    citations: [
      {
        title: 'Lessons from building Claude Code: How we use skills',
        url: 'https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/',
        section: 'adversarial-review',
        claim: 'fresh-eyes サブエージェントで批判的レビューを行う adversarial-review パターン。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Best practices for Claude Code',
        url: 'https://code.claude.com/docs/en/best-practices',
        section: 'Review against your spec',
        claim: '別コンテキストで仕様突合レビューを行い、スタイル指摘を省いて本質欠陥に集中させる。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
]
