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
  zeroToOneFlowNote: 'Step 1→5 を上から順に進めます（1〜3は初回設計、4〜5は機能ごとに反復）',
  oneToNFlowNote: '初回・節目は Step 1〜2、日々の改修は Step 3→4→5 を反復します',
  steps: [
    // === 0 -> 1 ===
    {
      id: 'agy-0to1-project',
      order: 1,
      phase: 'zero-to-one',
      cadence: 'once',
      title: 'Project を作成し、権限・MCP（必要なら Claude Code 設定移行）を整える',
      summary:
        'App の New Project または CLI の agy --new-project でプロジェクトを作成。Request Review / Auto 権限と /mcp を確認します。既に Claude Code 資産があるなら公式インポート機能も使えます。',
      whyItMatters:
        'Antigravity 2.0 では設定・権限・Git Worktree 分離が Project 単位で管理されるため、最初に箱を整えることで安全に自律実行を任せられます。',
      commandMode: 'conditional',
      commandGuide: '当てはまるものだけ実行（App UI の New Project なら CLI コマンド不要）',
      commands: [
        {
          command: 'agy --new-project',
          role: 'choice',
          badge: '初回 / CLI',
          when: 'ターミナルから新規 Project を作る時（App UI で作るなら不要）',
        },
        {
          command: '/mcp',
          role: 'optional',
          badge: '任意',
          when: '外部 MCP サーバーを接続・確認する時だけ',
        },
        {
          command: '/projects',
          role: 'optional',
          badge: '切替時',
          when: '複数 Project を切り替える時だけ',
        },
      ],
      checklist: [
        '単一フォルダまたは関連複数フォルダを1つの Project として登録する',
        '権限プリセット（既定の Request Review または Auto）とサンドボックス挙動を確認する',
        'Claude Code の既存スキル/ルールを流用したい場合は公式インポート手順を確認する',
      ],
      promptRelationNote: 'Project を作った直後に AGENTS.md の土台を整えるプロンプト',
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
      cadence: 'once',
      title: 'AGENTS.md（または .agents/rules/）で常設ルールを階層配置する',
      summary:
        '毎回のプロンプトに規約を書かなくて済むよう、リポジトリ直下に AGENTS.md（または GEMINI.md）を配置し、ビルド/テストコマンド・禁止依存・設計方針を定義します。',
      whyItMatters:
        '公式ガイドの「Layer your instructions」原則により、常設規約を Rules 層へ逃がすことで各ターンのプロンプトをゴールと検証だけに集中できます。',
      artifacts: ['AGENTS.md', '.agents/rules/*.md'],
      checklist: [
        '最初は AGENTS.md（または GEMINI.md）1ファイルだけでOK。必要最小限の規約だけ書く',
        '特定ファイル種別限定の規約が増えたら .agents/rules/*.md（trigger: glob）へ逃がす',
        'Remote Agents 利用時は /env-setup で再現可能な環境セットアップも整える',
      ],
      promptRelationNote: 'チャットにそのまま貼って最小構成の AGENTS.md を作成させる',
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
      cadence: 'once',
      title: '/plan /grill-me で設計を壁打ちし、Implementation Plan にコメントして合意する',
      summary:
        '要件に曖昧さが残るうちは /plan /grill-me で1問1答の設計インタビューを受け、生成された Implementation Plan Artifact にインラインコメントを入れて計画を磨きます。',
      whyItMatters:
        '/plan を明示すると設定に関わらず承認待ちで停止するため、コード変更前に設計ミスや認識ズレを確実に潰せます。',
      commandMode: 'single',
      commandGuide: '要件が固まっていない新規設計の前に実行（下のプロンプトはコマンド付きで即コピー可）',
      commands: [
        {
          command: '/plan /grill-me',
          role: 'recommended',
          badge: '推奨',
          when: '仕様や設計に迷いがある時、1問1答で抜け漏れを詰める',
        },
      ],
      artifacts: ['Implementation Plan (Artifact)'],
      checklist: [
        '達成したいアウトカムと懸念論点を伝え、設計の抜け漏れを質問させる',
        '生成された Implementation Plan にインラインコメントで軌道修正を入れる',
        '重要設計は実装前に敵対レビュープロンプトで前提の穴を突かせる',
      ],
      promptRelationNote: '先頭に /plan /grill-me が付くため、下の即コピーだけでそのまま開始できる',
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
      cadence: 'every-task',
      title: '王道4要素で実装し、テスト＋/browser で実測検証する',
      summary:
        '「Goal / Scope & Inputs（@参照） / Constraints（Negative Constraints） / Verification（末尾に実行可能コマンド）」の4要素で指示し、UIがあれば /browser で実画面・Consoleエラー0を検証します。',
      whyItMatters:
        '末尾に具体的な検証コマンドや /browser 手順を置くことで、エージェント自身がエラーを見て自己修復する Closed-loop が機能します。',
      commandMode: 'single',
      commandGuide: 'UI・画面を伴う変更の時だけ追加で実行（バックエンドのみなら不要）',
      commands: [
        {
          command: '/browser',
          role: 'optional',
          badge: 'UI変更時のみ',
          when: '画面レイアウト・Consoleエラー0・スクショ証跡を確認したい時だけ',
        },
      ],
      artifacts: ['Walkthrough (Artifact + Screenshots)'],
      checklist: [
        '変更禁止箇所（Negative Constraints）を明示して関係ない改変を防ぐ',
        'プロンプト末尾に npm test / type-check / ビルドコマンドを置く',
        'UI変更時は /browser で 390px/PC 表示・Consoleエラー0・Walkthrough スクショ添付まで求める',
      ],
      pitfall: '脱線したまま最後まで待たず、早めに Stop → Revert（CLI は Esc → /rewind）で軌道修正するのが公式推奨です。',
      promptRelationNote: '機能実装を依頼する時の基本 4 要素プロンプト（UI検証だけなら下の別テンプレを使用）',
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
      cadence: 'every-task',
      title: '/learn でセッションの修正・知見を Rules / Skills へ恒久資産化する',
      summary:
        '一区切りついたら /learn を実行し、セッション中の軌道修正やハマりどころを learning_proposal.md としてまとめさせ、承認して Rules や .agents/skills/ へ昇格させます。',
      whyItMatters:
        'Antigravity 4大原則の「Self-improvement」を回すことで、同じ説明を二度としなくて済む強い開発環境に育ちます。',
      commandMode: 'single',
      commandGuide: 'ハマりどころや規約修正が発生したセッション末尾だけ実行（毎回必須ではありません）',
      commands: [
        {
          command: '/learn',
          role: 'recommended',
          badge: '学びがあった時',
          when: '次回以降も防ぎたいミスや手順が判明したセッション末尾に実行',
        },
      ],
      artifacts: ['learning_proposal.md', '.agents/rules/*.md', '.agents/skills/<name>/SKILL.md'],
      checklist: [
        'ハマった環境手順や規約修正があったセッション末尾に /learn を実行する',
        '提案された learning_proposal.md で Rule（常時/glob）か Skill（手順）かの分類をレビューする',
        'Skill には誤発火を防ぐ Negative triggers（Don\'t use for...）を必ず入れる',
      ],
      promptRelationNote: '/learn 付きでそのまま実行し、Rule / Skill の粒度を精査させる',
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
      cadence: 'once',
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
      promptRelationNote: '既存リポジトリを初めて触る時にそのまま貼って編集禁止で調査させる',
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
      cadence: 'periodic',
      title: '既存の Rules・Skills を棚卸し＆引き算整備する（旧 Workflows は移行）',
      summary:
        'AGENTS.md（公式上限 24 KB・実務目安200行未満）や .agents/rules/*.md を実態に合わせてスリム化し、旧 .agents/workflows/*.md があれば /migrate-workflows で Skills へ移行します。',
      whyItMatters:
        'ETH Zurich 研究では過剰なリポ概要の自動生成がコスト+20%超・成功率低下を招くと報告されています。非標準の最小要件だけ残し、領域別ルールは trigger: glob へ逃がすのが鉄則です。',
      commandMode: 'single',
      commandGuide: '旧 .agents/workflows/*.md が残っているリポジトリだけ実行（無ければスキップ）',
      commands: [
        {
          command: '/migrate-workflows',
          role: 'optional',
          badge: '旧形式ありのみ',
          when: '.agents/workflows/*.md が残っている場合だけ Skills へ移行',
        },
      ],
      artifacts: ['AGENTS.md', '.agents/rules/*.md', '.agents/skills/<name>/SKILL.md'],
      checklist: [
        '既存の AGENTS.md / .agents/rules/ から自明な概要・古いコマンド・ルール衝突を削る',
        '特定領域のルールは trigger: glob へ分離し、1ファイル 24 KB（実務目安200行）内に収める',
        '旧 .agents/workflows/*.md は /migrate-workflows で SKILL.md へ移行する',
      ],
      pitfall: 'リポジトリのディレクトリ構成を丸ごと LLM に自動生成させて AGENTS.md へ貼るのは、コスト増と注意分散を招くアンチパターンです。',
      promptRelationNote: '既存の AGENTS.md / Rules / Skills を引き算監査したい時に貼る',
      primaryPromptId: 'agy-harness-audit',
      relatedPromptIds: ['agy-harness-audit', 'agy-rules-setup', 'agy-skill-authoring'],
      citations: [
        {
          title: 'Rules | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/rules/',
          section: 'Size limits / Rule activation modes',
          claim: '1ファイル上限 24 KB（超過分切り詰め）・共有予算 20,000 tokens・4種 trigger の公式仕様。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Workflows to skills migration | Google Antigravity Docs',
          url: 'https://antigravity.google/docs/migration/workflows-to-skills/',
          section: 'Overview',
          claim: '非推奨の旧 IDE Workflows から Agent Skills（SKILL.md）への移行手順と /migrate-workflows を提供。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'agy-1toN-mode-select',
      order: 3,
      phase: 'one-to-n',
      cadence: 'every-task',
      title: 'Single Agent First で改修規模に応じたモード・コマンドを使い分ける',
      summary:
        '基本は単一エージェント＋Skills（1〜2ファイルの局所修正はコマンド不要で Fast Mode）。規模や難度に応じて /plan・/goal・/boost・/swarm から1つだけ選びます。',
      whyItMatters:
        '単純なタスクに過剰なループやマルチエージェントを使うと重複調査でコストが跳ね上がります（Single Agent First）。規模に合った最小の武器選びが最速です。',
      commandMode: 'pick-one',
      commandGuide: '規模に合う1つだけ選択（全部実行不要・1〜2ファイル修正はコマンド不要）',
      commands: [
        {
          command: '/plan',
          role: 'choice',
          badge: '複数ファイル',
          when: 'まず計画合意してから複数ファイルを安全に改修したい時（基本）',
        },
        {
          command: '/goal',
          role: 'choice',
          badge: '自律完遂',
          when: '全テスト通過など機械判定できる完了条件までやり切らせたい時',
        },
        {
          command: '/boost',
          role: 'choice',
          badge: '難問デバッグ',
          when: '原因不明の競合状態・性能障害を深く反証調査したい時',
        },
        {
          command: '/swarm',
          role: 'optional',
          badge: '排他並列のみ',
          when: '担当ファイルが完全独立した複数作業を同時進行したい時だけ',
        },
      ],
      checklist: [
        'まず単一エージェントで解けるか判断し、1〜2ファイル修正は Fast Mode を使う',
        '原因不明の競合・性能障害は /boost、機械判定できる完了目標は /goal を選ぶ',
        '担当ファイルが完全に独立した並列作業のときだけ /swarm（排他境界明記）を使う',
      ],
      pitfall: '組織図をコピーしたような不要なマルチエージェントや必須のサブエージェント委任はコスト+55%増のアンチパターンです。',
      promptRelationNote: '基本（単一エージェント）の改修プロンプト。/boost・/goal・/swarm 用は下の別テンプレから選択',
      primaryPromptId: 'agy-four-part-build',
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
          title: 'How to Build Durable Agentic Systems with Google Antigravity',
          url: 'https://cloud.google.com/blog/topics/developers-practitioners/how-to-build-durable-agentic-systems-with-google-antigravity-from-instructions-to-loops',
          section: 'Scale the harness to the task (5 levels)',
          claim: 'Simple question から System までタスク規模に応じ、単純タスクへ過剰なループや複雑機構を持ち込まない設計指針。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'agy-1toN-verify-review',
      order: 4,
      phase: 'one-to-n',
      cadence: 'every-task',
      title: '/diff・実ブラウザ検証・敵対レビューで出荷品質を証明する',
      summary:
        '変更後は /diff と自動テストを通し、UI変更がある時だけ /browser で実画面検証。重要変更は別視点の敵対レビュー（Critic）で回帰・エッジケース・セキュリティを検証します。',
      whyItMatters:
        'Antigravity の「Trust」原則通り、言葉の完了報告ではなくテスト出力・Diff・スクリーンショット付き Walkthrough で品質を証明します。',
      commandMode: 'sequence',
      commandGuide: 'まず 1 で差分確認。2 は UI に影響がある変更の時だけ実行',
      commands: [
        {
          command: '/diff',
          role: 'required',
          badge: '1. 基本',
          when: 'まずコード変更差分を自分の目で確認する（毎回）',
        },
        {
          command: '/browser',
          role: 'optional',
          badge: '2. UI変更時',
          when: '画面に影響がある時だけ PC/390px 表示と Console エラー 0 を確認',
        },
      ],
      checklist: [
        '既存テスト＋新規回帰テスト＋型チェックの全通過を確認する',
        'UI影響がある場合は /browser でデスクトップ・モバイル幅とコンソールエラー0を確認する',
        '敵対レビュープロンプトで差分・設計書の死角を洗い出す',
      ],
      promptRelationNote: '/diff 確認後、別視点の Critic として差分の死角を炙り出す時に貼る',
      primaryPromptId: 'pr-adversarial-review',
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
      cadence: 'every-task',
      title: '/learn で学びを還流し、定期棚卸し＋Hooks で環境を洗練させる',
      summary:
        '繰り返し直す罠は /learn で Rules / Skills に昇格させ、自動整形や危険操作遮断は .agents/hooks.json で確定制御。あわせて節目ごとに古い・衝突するルールを削る棚卸しも行います。',
      whyItMatters:
        '足し算（/learn）と引き算（定期棚卸し）の両輪を回すことで、ルール衝突やコンテキスト肥大化を防ぎながら長期運用の安定性を高められます。',
      commandMode: 'single',
      commandGuide: '再発防止したい学びや修正があったセッション末尾だけ実行（毎回必須ではありません）',
      commands: [
        {
          command: '/learn',
          role: 'recommended',
          badge: '学びがあった時',
          when: '同じミスを防ぎたい教訓が出たセッション末尾に実行',
        },
      ],
      artifacts: ['.agents/rules/*.md', '.agents/skills/<name>/SKILL.md', '.agents/hooks.json'],
      checklist: [
        'セッション末に /learn で今回の教訓を proposal 化し、粒度を精査して保存する',
        '自動整形や禁止コマンド遮断など例外ゼロの制約は .agents/hooks.json で確定的制御する',
        '定期的に Rules / Skills の棚卸し監査を行い、重複・衝突・陳腐化した記述を削る',
      ],
      promptRelationNote: '/learn 実行時に既存ルールとの重複・肥大を防ぎつつ資産化させる指示',
      primaryPromptId: 'agy-learn-capture',
      relatedPromptIds: ['agy-learn-capture', 'agy-harness-audit', 'agy-rules-setup'],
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
