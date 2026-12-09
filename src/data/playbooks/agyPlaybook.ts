import type { PlatformPlaybook } from '@/types/playbook'
import { VERIFIED_DATE } from '@/data/platforms'

export const agyPlaybook: PlatformPlaybook = {
  platform: 'agy',
  intro:
    'Google Antigravity（AGY）はエディタ・ターミナル・ブラウザを横断する Agent-first プラットフォームです。チャット文を飾り立てるより「命令の階層化（Rules/Skills）」「4要素（Goal/Scope/Constraints/Verification）」「Artifacts・/browser による実測検証」「/learn による自己改善」を回すのが公式の王道です。',
  zeroToOneSummary:
    'Project と権限を整え、AGENTS.md 土台を置いたうえで /plan /grill-me で設計合意 → 王道4要素＋/browser検証 → /learn で学びを資産化します。',
  oneToNSummary:
    '編集なしの読み取り調査で既存構造を掴み、Rules/Skills 整備（旧Workflowsがあれば移行）→ タスク規模に応じたモード選択（Fast / Planning / /boost / /goal / /swarm）→ 検証・/learn へ繋ぎます。',
  steps: [
    // === 0 -> 1 ===
    {
      id: 'agy-0to1-project',
      order: 1,
      phase: 'zero-to-one',
      title: 'Project を作成し、権限・MCP（必要なら Claude Code 設定移行）を整える',
      summary:
        'App の New Project または CLI の agy --new-project でプロジェクトを作成。Request Review / Auto 権限と /mcp を確認します。既に Claude Code 資産があるなら公式インポート機能も使えます。',
      whyItMatters:
        'Antigravity 2.0 では設定・権限・Git Worktree 分離が Project 単位で管理されるため、最初に箱を整えることで安全に自律実行を任せられます。',
      commands: ['agy --new-project', '/mcp', '/projects'],
      checklist: [
        '単一フォルダまたは関連複数フォルダを1つの Project として登録する',
        '権限プリセット（既定の Request Review または Auto）とサンドボックス挙動を確認する',
        'Claude Code の既存スキル/ルールを流用したい場合は公式インポート手順を確認する',
      ],
      relatedPromptIds: ['agy-rules-setup'],
      citations: [
        {
          title: 'Projects | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/projects/',
          section: 'Core project concepts / Scoped settings and permissions',
          claim: 'Project 単位で複数フォルダ・Worktree分離・権限プリセット（Request Review / Auto）を管理する。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Migrate from Claude Code | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/migration/claude-code/',
          section: 'Import in the Antigravity App',
          claim: 'Claude Code の skills / rules / agents / MCP servers を可逆プラグインとして取り込める。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'agy-0to1-rules',
      order: 2,
      phase: 'zero-to-one',
      title: 'AGENTS.md（または .agents/rules/）で常設ルールを階層配置する',
      summary:
        '毎回のプロンプトに規約を書かなくて済むよう、リポジトリ直下に AGENTS.md（または GEMINI.md）を配置し、ビルド/テストコマンド・禁止依存・設計方針を定義します。',
      whyItMatters:
        '公式ガイドの「Layer your instructions」原則により、常設規約を Rules 層へ逃がすことで各ターンのプロンプトをゴールと検証だけに集中できます。',
      artifacts: ['AGENTS.md', '.agents/rules/*.md'],
      checklist: [
        'チーム共有の常時有効ルールは AGENTS.md（または GEMINI.md）に書く',
        '特定ファイル種別限定の規約は .agents/rules/*.md に frontmatter（trigger: glob 等）で配置する',
        'Remote Agents 利用時は /env-setup で再現可能な環境セットアップも整える',
      ],
      relatedPromptIds: ['agy-rules-setup'],
      citations: [
        {
          title: 'Prompting and instructions | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/learn/prompting/',
          section: 'Layer your instructions',
          claim: 'Workspace rules（AGENTS.md / GEMINI.md / .agents/rules/*.md）・Global rules・Skills・Turn prompt の4層分離を推奨。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Remote Agents | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/remote-agents/',
          section: 'Setup scripts and /env-setup / Rules and skills',
          claim: 'リポジトリ内の AGENTS.md・.agents/skills は自動読込され、/env-setup で環境構築を再現可能にできる。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'agy-0to1-plan-grill',
      order: 3,
      phase: 'zero-to-one',
      title: '/plan /grill-me で設計を壁打ちし、Implementation Plan にコメントして合意する',
      summary:
        '要件に曖昧さが残るうちは /plan /grill-me で1問1答の設計インタビューを受け、生成された Implementation Plan Artifact にインラインコメントを入れて計画を磨きます。',
      whyItMatters:
        '/plan を明示すると設定に関わらず承認待ちで停止するため、コード変更前に設計ミスや認識ズレを確実に潰せます。',
      commands: ['/plan /grill-me'],
      artifacts: ['Implementation Plan (Artifact)'],
      checklist: [
        '達成したいアウトカムと懸念論点を伝え、設計の抜け漏れを質問させる',
        '生成された Implementation Plan にインラインコメントで軌道修正を入れる',
        '重要設計は実装前に敵対レビュープロンプトで前提の穴を突かせる',
      ],
      relatedPromptIds: ['plan-grill-me', 'plan-adversarial-review'],
      citations: [
        {
          title: 'Grill me command (/grill-me) | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/commands/grill-me/',
          section: 'Overview',
          claim: '設計上の判断を1問1答のインタビューで詰めてから計画に落とす公式スラッシュコマンド。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Plan (Implementation Plan) | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/implementation-plan/',
          section: 'Overview',
          claim: 'Implementation Plan Artifact にインラインコメントを付けて非同期フィードバック・承認できる。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'agy-0to1-build-verify',
      order: 4,
      phase: 'zero-to-one',
      title: '王道4要素で実装し、テスト＋/browser で実測検証する',
      summary:
        '「Goal / Scope & Inputs（@参照） / Constraints（Negative Constraints） / Verification（末尾に実行可能コマンド）」の4要素で指示し、UIがあれば /browser で実画面・Consoleエラー0を検証します。',
      whyItMatters:
        '末尾に具体的な検証コマンドや /browser 手順を置くことで、エージェント自身がエラーを見て自己修復する Closed-loop が機能します。',
      commands: ['/browser'],
      artifacts: ['Walkthrough (Artifact + Screenshots)'],
      checklist: [
        '変更禁止箇所（Negative Constraints）を明示して関係ない改変を防ぐ',
        'プロンプト末尾に npm test / type-check / ビルドコマンドを置く',
        'UI変更時は /browser で 390px/PC 表示・Consoleエラー0・Walkthrough スクショ添付まで求める',
      ],
      pitfall: '脱線したまま最後まで待たず、早めに Stop → Revert（CLI は Esc → /rewind）で軌道修正するのが公式推奨です。',
      relatedPromptIds: ['agy-four-part-build', 'agy-browser-ui-verify'],
      citations: [
        {
          title: 'Prompting and instructions | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/learn/prompting/',
          section: 'Four parts of an effective prompt',
          claim: 'Goal / Scope and inputs / Constraints / Verification の4要素と末尾検証・Negative Constraints・早期軌道修正を公式定義。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Browser command (/browser) | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/commands/browser/',
          section: 'Overview',
          claim: '実ブラウザでのUI操作・DOM/Console/Network検証とスクリーンショット証跡取得をサポート。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'agy-0to1-learn',
      order: 5,
      phase: 'zero-to-one',
      title: '/learn でセッションの修正・知見を Rules / Skills へ恒久資産化する',
      summary:
        '一区切りついたら /learn を実行し、セッション中の軌道修正やハマりどころを learning_proposal.md としてまとめさせ、承認して Rules や .agents/skills/ へ昇格させます。',
      whyItMatters:
        'Antigravity 4大原則の「Self-improvement」を回すことで、同じ説明を二度としなくて済む強い開発環境に育ちます。',
      commands: ['/learn'],
      artifacts: ['learning_proposal.md', '.agents/rules/*.md', '.agents/skills/<name>/SKILL.md'],
      checklist: [
        'ハマった環境手順や規約修正があったセッション末尾に /learn を実行する',
        '提案された learning_proposal.md で Rule（常時/glob）か Skill（手順）かの分類をレビューする',
        'Skill には誤発火を防ぐ Negative triggers（Don\'t use for...）を必ず入れる',
      ],
      relatedPromptIds: ['agy-learn-capture', 'agy-skill-authoring'],
      citations: [
        {
          title: 'Learn command (/learn) | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/commands/learn/',
          section: 'Overview',
          claim: 'セッション中の修正や学びを振り返り、承認可能な提案（learning_proposal.md）から Rule / Skill へ保存する。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Agent skills | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/skills/',
          section: 'Best practices > Add negative triggers',
          claim: 'Progressive Disclosure で適切に発火させるため、簡潔な description と Negative triggers を推奨。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },

    // === 1 -> N ===
    {
      id: 'agy-1toN-readonly',
      order: 1,
      phase: 'one-to-n',
      title: 'まず「編集禁止」の読み取り調査（research / @参照）で既存構造を掴む',
      summary:
        '既存リポジトリではいきなり書き換えさせず、without editing any files を明示した読み取り専用調査でコールチェーン・規約・変更影響範囲を把握します。',
      whyItMatters:
        '@ メンションやターミナル Quote で対象をピンポイント指定しつつ探索を分離することで、無駄なファイル改変と誤前提を防ぎます。',
      checklist: [
        '起点ファイル・フォルダを @ メンションで明示する',
        '「ファイルの編集は行わないこと（read-only）」を明記する',
        '依存関係・リスク・既存テストの有無を構造化レポートで受け取る',
      ],
      relatedPromptIds: ['agy-readonly-research'],
      citations: [
        {
          title: 'How AI agents work | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/learn/how-agents-work/',
          section: 'Subagents / Research',
          claim: '読み取り専用の調査と編集タスクを分離してコンテキストを整理する実践パターン。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Mentions and quoting | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/at-mentions/',
          section: 'Overview',
          claim: '@ メンションと引用で対象ファイルやログを直接渡し、探索コストを削減する。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'agy-1toN-customization',
      order: 2,
      phase: 'one-to-n',
      title: '既存の Rules・Skills を整備する（旧 .agents/workflows があれば移行）',
      summary:
        'AGENTS.md や .agents/rules/*.md（4種 trigger）・.agents/skills/ を実態に合わせて整備します。旧 IDE Workflows（.agents/workflows/*.md）が残っていれば /migrate-workflows で Skills へ移行します。',
      whyItMatters:
        '旧単一MD形式の IDE Workflows は公式非推奨（Deprecated）となっており、Progressive Disclosure 対応の Skills へ移行することでトークン効率と精度が上がります。',
      commands: ['/migrate-workflows'],
      artifacts: ['AGENTS.md', '.agents/rules/*.md', '.agents/skills/<name>/SKILL.md'],
      checklist: [
        'リポジトリ実態（package.json / テスト / lint）を読ませてから AGENTS.md を更新する',
        '特定領域のルールは trigger: glob で必要時のみ読み込ませる',
        '旧 .agents/workflows/*.md は /migrate-workflows で SKILL.md へ移行する',
      ],
      relatedPromptIds: ['agy-rules-setup', 'agy-skill-authoring'],
      citations: [
        {
          title: 'Workflows to skills migration | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/migration/workflows-to-skills/',
          section: 'Overview',
          claim: '非推奨の旧 IDE Workflows から Agent Skills（SKILL.md）への移行手順と /migrate-workflows を提供。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Customization discovery | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/customization-discovery/',
          section: 'Where Antigravity looks',
          claim: 'Workspace（.agents/, AGENTS.md, GEMINI.md）と Personal（~/.gemini/config/）の探索仕様を定義。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'agy-1toN-mode-select',
      order: 3,
      phase: 'one-to-n',
      title: '改修規模に応じて実行モード・コマンドを正しく使い分ける',
      summary:
        '局所修正は Fast Mode、複数ファイル設計は Planning Mode / Orchestrator、難解バグは /boost、長期完遂は /goal、ファイル境界が独立した並列作業は /swarm（Worktree 分離可）を選びます。',
      whyItMatters:
        'すべてのタスクを単一モードで回すと「重い処理に Fast を使って破綻」や「軽い修正に過剰計画で遅延」が起きます。適切な武器選びが最速の近道です。',
      commands: ['/plan', '/goal', '/boost', '/swarm'],
      checklist: [
        '1〜2ファイルの単純修正 → Fast Mode（CLI: accept-edits / default）',
        '難解な競合状態・原因不明の性能障害 → /boost で深層反証解析',
        '担当ファイルが重複しない複数作業 → /swarm（排他ファイル境界を明記）',
      ],
      relatedPromptIds: ['agy-four-part-build', 'agy-boost-debug', 'agy-goal-autonomous', 'agy-swarm-parallel'],
      citations: [
        {
          title: 'Artifact review (Planning vs Fast mode) | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/artifact-review/',
          section: 'Planning mode vs Fast mode',
          claim: '複雑な複数ファイル設計は Planning Mode、局所的な小修正は Fast Mode を使い分ける。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Boost deep reasoning (/boost) | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/boost/',
          section: 'Overview',
          claim: '難解なデバッグや高難度リファクタ向けに深層推論・反証ループを回す /boost コマンド。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Goal command (/goal) | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/commands/goal/',
          section: 'Overview',
          claim: '客観的な完了証拠（テスト通過・ビルドエラー0等）に向けて複数ステップを自律完遂する /goal。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'agy-1toN-verify-review',
      order: 4,
      phase: 'one-to-n',
      title: '/diff・実ブラウザ検証・敵対レビューで出荷品質を証明する',
      summary:
        '変更後は /diff と自動テスト、UI変更は /browser 検証を通し、重要変更は別視点の敵対レビュー（Critic）で回帰・エッジケース・セキュリティを検証します。',
      whyItMatters:
        'Antigravity の「Trust」原則通り、言葉の完了報告ではなくテスト出力・Diff・スクリーンショット付き Walkthrough で品質を証明します。',
      commands: ['/diff', '/browser'],
      checklist: [
        '既存テスト＋新規回帰テスト＋型チェックの全通過を確認する',
        'UI影響がある場合は /browser でデスクトップ・モバイル幅とコンソールエラー0を確認する',
        '敵対レビュープロンプトで差分・設計書の死角を洗い出す',
      ],
      relatedPromptIds: ['pr-adversarial-review', 'agy-browser-ui-verify', 'plan-adversarial-review'],
      citations: [
        {
          title: 'Diff command (/diff) - Antigravity CLI | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/cli/commands/diff/',
          section: 'Overview',
          claim: '変更差分を素早くレビュー・監査するための /diff コマンド。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Walkthrough | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/walkthrough/',
          section: 'Overview',
          claim: '変更内容と検証結果・スクリーンショットを Walkthrough Artifact に集約してレビュー可能にする。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'agy-1toN-improve',
      order: 5,
      phase: 'one-to-n',
      title: '作業末に /learn で学びを還流し、例外ゼロ規約は Hooks へ',
      summary:
        '既存プロジェクト特有の罠や繰り返し直す指摘を /learn で Rules / Skills に昇格させ、自動フォーマットや危険操作遮断など確定的ガードレールは .agents/hooks.json で強制します。',
      whyItMatters:
        '人が都度レビューで直していた暗黙知をリポジトリ側の Rules / Skills / Hooks に定着させることで、長期運用の安定性が跳ね上がります。',
      commands: ['/learn'],
      artifacts: ['.agents/rules/*.md', '.agents/skills/<name>/SKILL.md', '.agents/hooks.json'],
      checklist: [
        'セッション末に /learn で今回の教訓を proposal 化し、粒度を精査して保存する',
        '自動整形や禁止コマンド遮断など例外ゼロの制約は .agents/hooks.json で確定的制御する',
      ],
      relatedPromptIds: ['agy-learn-capture', 'agy-rules-setup'],
      citations: [
        {
          title: 'Learn command (/learn) | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/commands/learn/',
          section: 'Overview',
          claim: '/learn による振り返りと Rule / Skill 提案フロー。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'How AI agents work | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/learn/how-agents-work/',
          section: 'Hooks / Guardrails',
          claim: 'PreToolUse / PostToolUse の hooks.json による確定的ガードレール制御。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
  ],
}
