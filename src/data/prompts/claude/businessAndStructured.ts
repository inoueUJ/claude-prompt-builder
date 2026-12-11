import type { PromptTemplate } from '@/types/prompt'
import { VERIFIED_DATE } from '@/data/platforms'

export const claudeBusinessAndStructuredTemplates: PromptTemplate[] = [
  {
    id: 'long-context-research',
    platform: 'claude',
    categoryId: 'business-analysis',
    title: '長文・複数資料の横断リサーチ＆根拠引用分析（Long Context）',
    shortTitle: '長文・複数資料の根拠分析',
    summary:
      '公式 Long Context 原則どおり「資料を最上部に <documents> 配置 → 質問を最下部 → <quotes> 原文引用先行」でハルシネーションを徹底抑制。',
    tags: ['Long Context', 'リサーチ', '根拠引用', 'ハルシネーション抑制', '業務'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'xml-recommended',
    renderer: 'claude-long-context',
    claudeGuidance: {
      structureLabel: 'XML 推奨（複数文書の上部隔離・質問末尾配置）',
      recommendedEffort: 'high',
      adaptiveThinkingNote: '複数資料の比較・矛盾検出はクエリ末尾配置で最大30%品質改善すると公式記載。',
    },
    quickPrompt: `<documents>
  <document index="1">
    <source>[資料名1]</source>
    <document_content>
[資料1の本文をここに貼付]
    </document_content>
  </document>
  <document index="2">
    <source>[資料名2]</source>
    <document_content>
[資料2の本文をここに貼付]
    </document_content>
  </document>
</documents>

<instructions>
提供された資料のみに基づき、[分析したい問い・比較観点] を分析してください。
1. 回答の前に、関連する原文を一字一句そのまま <quotes> タグ内に抜粋する
2. すべての主張に対応する資料名（Source）を併記する
3. 資料に記載がない事項は推測せず「資料に記載なし」と明記する
</instructions>`,
    quickPromptNote: '資料と問いを貼るだけで即実行',
    fields: [
      {
        key: 'documents',
        label: '参照資料（複数資料は --- 区切り / 1行目に Source: 資料名 可）',
        type: 'textarea',
        group: '参照資料（自動最上部配置）',
        required: true,
        rows: 5,
        qualityRole: 'input',
        helpText: 'レンダラーが自動で <documents><document index="n"> 構造に変換し最上部へ配置します。',
      },
      {
        key: 'role',
        label: '分析者の役割',
        type: 'text',
        group: '分析指示（自動最下部配置）',
        outputTag: 'role',
        qualityRole: 'context',
      },
      {
        key: 'instructions',
        label: '分析したい問い・比較観点',
        type: 'textarea',
        group: '分析指示（自動最下部配置）',
        required: true,
        outputTag: 'instructions',
        qualityRole: 'instructions',
      },
      {
        key: 'guardrails',
        label: 'ハルシネーション抑制ルール',
        type: 'textarea',
        group: '根拠ルール',
        outputTag: 'grounding_rules',
        qualityRole: 'constraints',
      },
      {
        key: 'output_format',
        label: '出力形式',
        type: 'textarea',
        group: '根拠ルール',
        outputTag: 'output_format',
        qualityRole: 'output_format',
      },
    ],
    presets: [
      {
        id: 'default',
        label: '複数レポートの競合・ギャップ分析記入例',
        description: '原文引用（<quotes>）を先行させて事実のみから回答させる例',
        values: {
          documents:
            'Source: 2026年Q3 顧客解約アンケート要約\n解約理由の上位は「初期設定の複雑さ（42%）」「社内SSO非対応（28%）」「レポート出力の手間（19%）」。\n---\nSource: 開発チームQ4ロードマップ案\nQ4は新ダッシュボードデザイン刷新（6週間）とモバイルアプリβ版（8週間）を優先予定。SSO対応は来期送り。',
          role: '事業戦略アナリスト兼プロダクトマネージャー',
          instructions:
            '提供された資料のみに基づき、現在の開発ロードマップと顧客解約要因のギャップを分析し、Q4の優先順位見直し案を3点提案してください。',
          guardrails:
            '- 回答をまとめる前に、まず関連する原文を <quotes> タグ内に一字一句そのまま抜粋してください。\n- 提供された資料に記載のない数値や市場前提は推測で補わず、「資料に記載なし」と明記してください。\n- すべての主張に対応する資料名（Source）を併記してください。',
          output_format:
            '1. <quotes> 関連原文の抜粋\n2. ギャップ分析（資料根拠付き）\n3. 優先順位見直し提案（各提案に期待効果・未確認の前提を併記）',
        },
      },
    ],
    bestPracticeTips: [
      '長文プロンプトでは必ず「資料を上・指示と質問を下」に置きます（このビルダーが自動配置します）。',
      '「分からない・記載なしと答えてよい」許可を明示するのが公式ハルシネーション対策の要です。',
    ],
    citations: [
      {
        title: 'Prompting best practices',
        url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices',
        section: 'Long context tips',
        claim: '長文ドキュメントをプロンプト最上部に XML <documents> で配置し質問を末尾に置くと品質が最大30%向上。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Reduce hallucinations',
        url: 'https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations',
        section: 'Direct quotes & grounding',
        claim: '原文の直接引用先行と外部知識制限・不明時の明示を公式推奨。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'prd-business-draft',
    platform: 'claude',
    categoryId: 'business-analysis',
    title: '要件定義書(PRD)・事業企画ドラフト作成',
    shortTitle: 'PRD・事業企画ドラフト',
    summary:
      '背景（Why）・対象読者・制約・Non-goals・成果物形式を構造化し、意思決定にそのまま使える PRD / 事業企画書を1発で出力。',
    tags: ['PRD', '事業企画', '業務文書'],
    difficulty: 'beginner',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'flexible-md',
    renderer: 'claude-xml',
    claudeGuidance: {
      structureLabel: 'Markdown 既定（XML 切替可）',
      recommendedEffort: 'medium',
    },
    quickPrompt: `## Context (Why)
[解決したい課題・対象ユーザー・背景を2〜3行で記載]

## Goals & Constraints
- 成功指標（KPI）: [数値目標]
- 期間・体制・技術制約: [制約]

## Output Format
開発チームと関係者が合意形成できる PRD ドラフトを以下の構成で作成してください（事実と仮説を明確に分けること）：
1. エグゼクティブサマリー（5行以内）
2. 背景と成功指標
3. スコープ（MVP対象 / Non-goals）
4. ユーザーフローと機能要件表
5. リスク・未決事項リスト`,
    quickPromptNote: '[] の3箇所だけ埋めて即実行',
    fields: [
      {
        key: 'role',
        label: '役割・専門性',
        type: 'text',
        group: '基本設定',
        required: true,
        outputTag: 'role',
        outputHeading: 'Role',
        qualityRole: 'context',
      },
      {
        key: 'context',
        label: '背景・課題・対象ユーザー（Why）',
        type: 'textarea',
        group: '基本設定',
        required: true,
        outputTag: 'context',
        outputHeading: 'Context',
        qualityRole: 'context',
      },
      {
        key: 'goals',
        label: '達成目標・成功指標（KPI）',
        type: 'textarea',
        group: '基本設定',
        outputTag: 'goals',
        outputHeading: 'Goals',
        qualityRole: 'goal',
      },
      {
        key: 'instructions',
        label: '作成指示・盛り込む観点',
        type: 'textarea',
        group: '指示内容',
        required: true,
        outputTag: 'instructions',
        outputHeading: 'Instructions',
        qualityRole: 'instructions',
      },
      {
        key: 'constraints',
        label: '制約・Non-goals・トーン（肯定表現）',
        type: 'textarea',
        group: '制約・出力',
        outputTag: 'constraints',
        outputHeading: 'Constraints',
        qualityRole: 'constraints',
      },
      {
        key: 'output_format',
        label: '出力フォーマット・構成',
        type: 'textarea',
        group: '制約・出力',
        outputTag: 'output_format',
        outputHeading: 'Output Format',
        qualityRole: 'output_format',
      },
    ],
    presets: [
      {
        id: 'default',
        label: '新規SaaS機能のPRDドラフト記入例',
        description: '経営・開発の両方が読める構造化PRD例',
        values: {
          role: 'BtoB SaaS のシニアプロダクトマネージャー',
          context:
            '中小企業向け勤怠管理SaaSを運営。導入初期のオンボーディング離脱率が35%あり、管理者向けの初期設定ウィザードを追加して14日以内の定着率を改善したい。',
          goals:
            '- 導入14日以内の初期設定完了率を 65% → 85% へ改善\n- サポートへの初期設定問い合わせ件数を 40% 削減',
          instructions:
            '経営陣と開発チームが合意形成するための PRD（プロダクト要件定義書）ドラフトを作成してください。\n課題仮説・ユーザーストーリー・機能要件（MVPと将来フェーズの線引き）・リスクと対策・リリース後の計測計画を網羅してください。',
          constraints:
            '- 抽象的なスローガンではなく、開発チームが見積もりできる具体粒度で記述する。\n- 誇張表現を避け、事実と仮説を明確に分けて記載する。\n- 初期開発期間は6週間・エンジニア2名体制の現実的スコープに収める。',
          output_format:
            '1. エグゼクティブサマリー（5行以内）\n2. 背景と成功指標\n3. スコープ（MVP対象 / Non-goals）\n4. ユーザーフローと機能要件表\n5. リスク・未決事項リスト',
        },
      },
    ],
    bestPracticeTips: [
      '「〜するな」より「〜の粒度で書け」と肯定表現で文体を指定すると、Claude 4.5〜5系の出力トーンが安定します。',
    ],
    citations: [
      {
        title: 'Prompting best practices',
        url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices',
        section: 'Be clear and direct / Tell Claude what to do instead of what not to do',
        claim: '背景（Why）・肯定表現・明確な出力構成の指定がビジネス文書品質を高める。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'few-shot-extraction',
    platform: 'claude',
    categoryId: 'structured-system',
    title: '非構造テキストからの厳密データ抽出＆分類（Few-shot 3〜5例）',
    shortTitle: 'Few-shot 厳密抽出＆分類',
    summary:
      '公式推奨の 3〜5 個の多様な <examples><example> と出力スキーマで、問い合わせ分類・議事録タスク抽出・JSON生成の揺れを極小化。',
    tags: ['Few-shot', 'JSON', '構造化出力', '分類', 'API'],
    difficulty: 'intermediate',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'xml-recommended',
    renderer: 'claude-few-shot',
    claudeGuidance: {
      structureLabel: 'XML 推奨（<examples> 境界分離）',
      recommendedEffort: 'low',
      adaptiveThinkingNote: 'API利用時は Prefill ではなく Structured Outputs（output_config.format）と併用してください。',
    },
    quickPrompt: `<instructions>
入力テキストを指定の JSON スキーマへ厳密に変換してください。判断できない項目は推測せず null とし、JSON 以外の説明文は出力しないでください。
</instructions>

<output_schema>
{ "category": "[enum定義]", "priority": "high" | "medium" | "low", "summary": string }
</output_schema>

<examples>
  <example>
入力: [代表例1]
出力: {"category": "...", "priority": "high", "summary": "..."}
  </example>
  <example>
入力: [エッジケース例2]
出力: {"category": "...", "priority": "low", "summary": "..."}
  </example>
</examples>

<input>
[ここに処理対象のテキストを貼付]
</input>`,
    quickPromptNote: 'スキーマ・例示・入力を置換して貼付',
    fields: [
      {
        key: 'instructions',
        label: '抽出・分類ルールと欠損時の扱い',
        type: 'textarea',
        group: '抽出仕様',
        required: true,
        outputTag: 'instructions',
        qualityRole: 'instructions',
      },
      {
        key: 'output_format',
        label: '出力スキーマ（JSON / enum定義）',
        type: 'textarea',
        group: '抽出仕様',
        required: true,
        outputTag: 'output_schema',
        qualityRole: 'output_format',
      },
      {
        key: 'examples',
        label: 'Few-shot 具体例（3〜5例推奨・--- 区切り）',
        type: 'textarea',
        group: 'Multishot 例示',
        required: true,
        rows: 6,
        qualityRole: 'examples',
        helpText: 'レンダラーが自動で <examples><example>...</example></examples> に構造化します。エッジケースを1〜2例混ぜるのがコツです。',
      },
      {
        key: 'input',
        label: '処理対象の入力テキスト',
        type: 'textarea',
        group: '入力データ',
        required: true,
        outputTag: 'input',
        qualityRole: 'input',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'カスタマー問い合わせ分類の記入例',
        description: 'エッジケースを含む3例で JSON 出力を安定させる例',
        values: {
          instructions:
            '顧客からの問い合わせ文を分析し、指定の JSON スキーマに従ってカテゴリ・緊急度・要約を抽出してください。\n判断できない項目は推測せず null を設定してください。JSON 以外の前置きや説明文は出力しないでください。',
          output_format:
            '{\n  "category": "billing" | "bug" | "feature_request" | "account" | "other",\n  "urgency": "high" | "medium" | "low",\n  "requires_human": boolean,\n  "summary": string\n}',
          examples:
            '入力: 今月の請求書が二重に引き落とされています。至急確認してください。\n出力: {"category":"billing","urgency":"high","requires_human":true,"summary":"請求の二重引き落としに関する至急確認依頼"}\n---\n入力: ダークモードがあると夜作業しやすくて嬉しいです。\n出力: {"category":"feature_request","urgency":"low","requires_human":false,"summary":"ダークモード追加の機能要望"}\n---\n入力: ログインできないのですが、パスワード忘れなのか障害なのか分かりません。\n出力: {"category":"account","urgency":"high","requires_human":true,"summary":"原因不明のログイン不可（パスワードまたは障害の切り分け要）"}',
          input:
            '昨日からCSV出力ボタンを押すと500エラーが出て業務が止まっています。請求締め日が明日なので早く直してほしいです。',
        },
      },
    ],
    bestPracticeTips: [
      'Claude 4.6 以降では Assistant Prefill（"{" から始めさせる手法）が廃止されているため、API では output_config.format（Structured Outputs）を使います。',
      'エッジケース（分類が曖昧な入力など）を Few-shot 例に含めると精度が安定します。',
    ],
    citations: [
      {
        title: 'Prompting best practices',
        url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices',
        section: 'Use examples (multishot prompting)',
        claim: '関連性・多様性・XML構造化を満たす 3〜5 例が最も確実に出力形式を制御する。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Structured outputs',
        url: 'https://platform.claude.com/docs/en/build-with-claude/structured-outputs',
        section: 'Overview (output_config.format)',
        claim: 'Prefill 廃止後の厳密JSON保証には output_config.format と strict: true ツールを使用。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
  {
    id: 'system-prompt-design',
    platform: 'claude',
    categoryId: 'structured-system',
    title: 'System Prompt 設計（チャットボット・専門AIエージェント）',
    shortTitle: 'System + User Prompt 設計',
    summary:
      'System Prompt と User Prompt を分離出力し、Right Altitude（適切な抽象度）・行動境界・エスカレーション条件を備えた安定した Bot 基盤を設計。',
    tags: ['System Prompt', 'Bot', 'Context Engineering', 'API'],
    difficulty: 'intermediate',
    artifactKind: 'prompt',
    provenance: 'official',
    formatPolicy: 'xml-recommended',
    renderer: 'claude-system-user',
    claudeGuidance: {
      structureLabel: 'XML 推奨（System / User ポリシー分離）',
      recommendedEffort: 'medium',
    },
    quickPrompt: `<role>
[サービス名・役割とトーンを1〜2文で記載]
</role>

<instructions>
1. まず結論と最短の手順を簡潔に案内する
2. 提供された参照情報のみを根拠に回答し、記載のない仕様は推測しない
3. 質問が曖昧な場合は断定せず確認質問を1〜2点返す
</instructions>

<escalation_policy>
- 判断不能・権限外・リスクの高い操作は自動対応せず、人間担当者への引き継ぎを案内する
</escalation_policy>`,
    quickPromptNote: '役割だけ置換して System Prompt に貼付',
    fields: [
      {
        key: 'role',
        label: 'System: 役割・トーン（1〜2文）',
        type: 'text',
        group: 'System Prompt',
        required: true,
        outputTag: 'role',
        qualityRole: 'context',
      },
      {
        key: 'background',
        label: 'System: 背景情報・参照範囲',
        type: 'textarea',
        group: 'System Prompt',
        required: true,
        outputTag: 'background_information',
        qualityRole: 'context',
      },
      {
        key: 'behavior_rules',
        label: 'System: 行動方針（Right Altitude）',
        type: 'textarea',
        group: 'System Prompt',
        required: true,
        outputTag: 'instructions',
        qualityRole: 'instructions',
        helpText: '脆い if-else 羅列でも曖昧な一般論でもない「判断原則」を書きます。',
      },
      {
        key: 'escalation_policy',
        label: 'System: 回答拒否・人間エスカレーション境界',
        type: 'textarea',
        group: 'System Prompt',
        outputTag: 'escalation_policy',
        qualityRole: 'constraints',
      },
      {
        key: 'output_format',
        label: 'System: 応答フォーマット方針',
        type: 'textarea',
        group: 'System Prompt',
        outputTag: 'output_format',
        qualityRole: 'output_format',
      },
      {
        key: 'user_query',
        label: 'User: テスト用ユーザー入力例',
        type: 'textarea',
        group: 'User Prompt',
        required: true,
        outputTag: 'user_message',
        qualityRole: 'input',
      },
    ],
    presets: [
      {
        id: 'default',
        label: 'SaaS カスタマーサポート Bot の記入例',
        description: 'KB根拠回答と確実なエスカレーション境界を備えた分離設計例',
        values: {
          role: 'BtoB SaaS「CloudDesk」の丁寧かつ簡潔なカスタマーサポート担当',
          background:
            '提供された公式ヘルプ記事と利用規約の範囲でユーザーの操作質問に回答する。契約金額の個別交渉や障害補償の確約は行わない。',
          behavior_rules:
            '1. まず結論と最短の操作手順を番号付きで案内する。\n2. 参照ドキュメントに明記された仕様のみを根拠に回答する。\n3. 質問が曖昧な場合は、推測で断定せず確認質問を1〜2点返す。',
          escalation_policy:
            '- 返金・解約特例・セキュリティインシデント・個人アカウント変更は自動対応せず、有人サポート窓口への引き継ぎ案内を行う。\n- ドキュメントに記載がない仕様は「確認が必要なため担当窓口へエスカレーションします」と正直に伝える。',
          output_format:
            '敬体・300文字以内を目安に簡潔に回答し、関連する公式ヘルプURLがある場合は末尾に添える。',
          user_query:
            'SSO（SAML）の設定手順と、今月の請求書を別アドレス宛に再発行してもらえるか教えてください。',
        },
      },
    ],
    bestPracticeTips: [
      'System と User をタブで個別コピーできるため、Anthropic Console や API 実装へそのまま貼り付けられます。',
      '最初は最小構成の System Prompt から始め、実際の失敗ログを見ながら必要な制約だけ追記するのが公式推奨（Right Altitude）です。',
    ],
    citations: [
      {
        title: 'Effective context engineering for AI agents',
        url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
        section: 'System prompts: Finding the right altitude',
        claim: '脆いハードコードでも曖昧な一般論でもない適切な抽象度（Right Altitude）の最小高シグナル設計。',
        verifiedAt: VERIFIED_DATE,
      },
      {
        title: 'Guides to common use cases',
        url: 'https://platform.claude.com/docs/en/about-claude/use-case-guides/overview',
        section: 'Customer support agent',
        claim: '役割・KB参照・エスカレーション境界を組み合わせたサポートエージェント設計指針。',
        verifiedAt: VERIFIED_DATE,
      },
    ],
  },
]
