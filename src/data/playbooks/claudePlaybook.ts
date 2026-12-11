import type { PlatformPlaybook } from '@/types/playbook'
import { VERIFIED_DATE } from '@/data/platforms'

export const claudePlaybook: PlatformPlaybook = {
  platform: 'claude',
  intro:
    'Claude Code を最大限に活かす鍵は「Claude がコードから読み取れない情報だけを短く伝えること」「自己検証できるチェック手段を渡すこと」「例外ゼロのルールは Hooks/Deny で強制すること」の3点です。新規（0→1）と既存（1→N）で最初の一手が変わります。',
  zeroToOneSummary:
    'いきなり実装に入らず、仕様インタビューで SPEC.md を固め、/init で最小限の CLAUDE.md 土台を作ってから Plan Mode → 検証ループで立ち上げます。',
  oneToNSummary:
    '既存コードベースをサブエージェントで安全に把握し、既存 CLAUDE.md の棚卸し（/doctor prompt-audit）と再現テスト駆動で壊さず育てます。',
  zeroToOneFlowNote: 'Step 1→5 を上から順に進めます（1〜3は初回のみ、4〜5は機能ごとに反復）',
  oneToNFlowNote: '初回・節目は Step 1〜2、日々の改修は Step 3→4→5 を反復します',
  steps: [
    // === 0 -> 1 ===
    {
      id: 'claude-0to1-spec',
      order: 1,
      phase: 'zero-to-one',
      cadence: 'once',
      title: 'いきなりコードを書かず、インタビュー駆動で SPEC.md を固める',
      summary:
        '曖昧な構想のまま実装を始めると手戻りが増えます。まず Claude に質問役を任せ、エッジケースや非対象範囲（Non-goals）を詰めて SPEC.md に落とします。',
      whyItMatters:
        'Claude 4.5〜5系は文字通りに指示を解釈するため、最初に仕様の境界を言語化しておくと後続の実装・レビュー品質が劇的に安定します。',
      artifacts: ['SPEC.md'],
      checklist: [
        '目的・対象ユーザー・成功条件を1段落で共有する',
        'Claude に曖昧な点・エッジケースを選択式で質問させる',
        '合意した仕様を SPEC.md に保存し、実装は新しいセッション（/clear）で開始する',
      ],
      pitfall: '仕様壁打ちの長い会話ログを引きずったまま実装に入るとコンテキストが膨張し精度が低下します。',
      promptRelationNote: '最初のチャットにそのまま貼って仕様を詰める（保存後に /clear）',
      relatedPromptIds: ['spec-interview', 'design-doc-adversarial-review'],
      citations: [
        {
          title: 'Best practices for Claude Code',
          url: 'https://code.claude.com/docs/en/best-practices',
          section: 'Tell Claude what it can\'t see > Brainstorm with Claude first',
          claim: '曖昧な新規開発は先にインタビューさせて SPEC.md を作成し、新規セッションで実装する流れを公式推奨。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'claude-0to1-init',
      order: 2,
      phase: 'zero-to-one',
      cadence: 'once',
      title: '/init でエージェントが動きやすい初期環境（CLAUDE.md 等）を生成する',
      summary:
        '骨組みができたら /init を実行し、ビルド・テストコマンドや規約を含む CLAUDE.md の叩き台を生成します。対話的に Skills や Hooks まで一気に組みたい場合は環境変数 CLAUDE_CODE_NEW_INIT=1 を使います。',
      whyItMatters:
        '毎ターン同じコマンドや規約を説明する手間をなくし、セッション開始時に必ずプロジェクト固有の前提を読み込ませるためです。',
      commandMode: 'sequence',
      commandGuide: 'A か B のどちらか1つを実行 → 終わったら「確認」を実行（A・B両方は不要）',
      commands: [
        {
          command: '/init',
          role: 'choice',
          badge: 'A / 通常',
          when: 'まずはこれで十分。スターター CLAUDE.md を自動生成',
        },
        {
          command: 'CLAUDE_CODE_NEW_INIT=1 claude',
          role: 'optional',
          badge: 'B / 対話設計',
          when: 'Skills・Hooks まで対話型で一括設計したい時だけ',
        },
        {
          command: '/context all',
          role: 'verify',
          badge: '実行後確認',
          when: '生成した CLAUDE.md が Memory files として読み込まれたか確認',
        },
      ],
      artifacts: ['CLAUDE.md'],
      checklist: [
        '/init を実行してスターター CLAUDE.md を生成する',
        '/context all で Memory files 配下に CLAUDE.md が読み込まれているか確認する',
        '個人ローカル専用メモは CLAUDE.local.md に分離し、チーム共有分だけ Git 管理する',
      ],
      promptRelationNote: '/init の後に CLAUDE.md を最小・高品質へ整え直したい時に使う',
      relatedPromptIds: ['claude-md-setup'],
      citations: [
        {
          title: 'How Claude remembers your project',
          url: 'https://code.claude.com/docs/en/memory',
          section: 'Set up a project CLAUDE.md',
          claim: '/init で初期 CLAUDE.md を生成、CLAUDE_CODE_NEW_INIT=1 で対話型マルチフェーズ設定、/context all で読込確認。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Commands - Claude Code Docs',
          url: 'https://code.claude.com/docs/en/commands',
          section: 'First session in a repo',
          claim: '初回セッションは /init → /memory → /mcp → subagents → /permissions の順で整える。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'claude-0to1-trim-and-tools',
      order: 3,
      phase: 'zero-to-one',
      cadence: 'once',
      title: 'CLAUDE.md を 200行未満にスリム化し、MCP・権限を整える',
      summary:
        '自動生成された CLAUDE.md から「コードを読めば分かる説明」を削り、単一テスト実行コマンド・設計上の罠・禁止事項だけに絞ります。続けて必要に応じて /mcp と /permissions を設定します。',
      whyItMatters:
        'CLAUDE.md は毎ターン常時読み込まれるため、長すぎると注意予算（attention budget）を圧迫して肝心のルールが無視されやすくなります。',
      commandMode: 'conditional',
      commandGuide: '必要なものだけ実行（全部必須ではありません）',
      commands: [
        {
          command: '/memory',
          role: 'required',
          badge: '基本',
          when: 'CLAUDE.md を開いて200行未満にスリム化する',
        },
        {
          command: '/mcp',
          role: 'optional',
          badge: '任意',
          when: '外部ツール（DB・GitHub・Figma等）を連携する時だけ',
        },
        {
          command: '/permissions',
          role: 'recommended',
          badge: '推奨',
          when: 'よく使うテスト実行の自動許可や危険操作の拒否を整える',
        },
      ],
      artifacts: ['CLAUDE.md', '.claude/settings.json'],
      checklist: [
        'CLAUDE.md を 200行未満に抑え、コードから自明な記述を削除する',
        '「単一テストファイルの実行方法」「型チェック」「lint」の正確なコマンドを記載する',
        '特定ディレクトリ限定の規約は .claude/rules/*.md（paths指定）に逃がす',
      ],
      pitfall: 'CLAUDE.md に IMPORTANT や MUST を連発して従わせようとするのは公式アンチパターン。例外ゼロの制約は Hooks / Deny ルールへ移します。',
      promptRelationNote: '自動生成された CLAUDE.md を200行未満へスリム化したい時に貼る',
      relatedPromptIds: ['claude-md-setup', 'claude-skill-authoring'],
      citations: [
        {
          title: 'Best practices for Claude Code',
          url: 'https://code.claude.com/docs/en/best-practices',
          section: 'Keep CLAUDE.md short / Enforce the rules that can\'t have exceptions',
          claim: 'CLAUDE.md は短く保ち、例外を許さないルールはプロンプトではなく Hooks や Permission Deny で決定論的に強制する。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'claude-0to1-plan-build',
      order: 4,
      phase: 'zero-to-one',
      cadence: 'every-task',
      title: 'Plan Mode（/plan）で変更計画を合意し、検証ループ付きで実装する',
      summary:
        '複数ファイルにまたがる機能実装は /plan で編集ブロック状態にしてから設計をレビューし、合意後にテスト・ビルド実行コマンド付きの検証ループで実装させます。',
      whyItMatters:
        '「コードを書かせるだけ」ではなく「自分でテストを走らせて合格証拠を出させる」ことで、品質と自己修復力が一段上がります。',
      commandMode: 'conditional',
      commandGuide: '基本は /plan のみ。複雑な設計・難問の時だけ /effort high を併用',
      commands: [
        {
          command: '/plan',
          role: 'required',
          badge: '基本',
          when: '複数ファイルの実装前に編集を止めて計画を合意する',
        },
        {
          command: '/effort high',
          role: 'optional',
          badge: '任意',
          when: '設計が複雑・原因が深い時だけ推論を深くする',
        },
      ],
      checklist: [
        '実装手順を細かく書くより「達成したい成果」と「検証コマンド」を明示する',
        '踏襲すべき既存パターンがあれば @path で具体ファイルを1つ指す',
        'テスト・型チェック・ビルドの実行出力を完了証拠として報告させる',
      ],
      promptRelationNote: '/plan で計画を固める時、または承認後の実装依頼としてそのまま貼る',
      relatedPromptIds: ['claude-code-verified-build'],
      citations: [
        {
          title: 'Choose a permission mode',
          url: 'https://code.claude.com/docs/en/permission-modes',
          section: 'Plan mode',
          claim: '/plan でファイル変更をブロックした状態で調査・計画合意してから実装へ移行する。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Best practices for Claude Code',
          url: 'https://code.claude.com/docs/en/best-practices',
          section: 'Give Claude a check to run',
          claim: 'テスト・型チェック・画面確認など自己検証できるチェック手段を与えることが最大の品質レバレッジ。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'claude-0to1-ship',
      order: 5,
      phase: 'zero-to-one',
      cadence: 'every-task',
      title: '出荷前チェック：/simplify → /diff・/code-review → 資産化',
      summary:
        '実装直後は必要に応じて /simplify で過剰実装を削ぎ落とし、/diff と /code-review（重要変更は別セッションの敵対レビュー）で欠陥を炙り出します。反復手順は Skill 化します。',
      whyItMatters:
        '書いた本人と同じセッション内だと自分の思い込みを肯定しがちです。別コンテキストの批判的レビューを通すことで見落としを劇的に減らせます。',
      commandMode: 'sequence',
      commandGuide: '上から順に必要なものだけ実行（毎回4つ全部は不要）',
      commands: [
        {
          command: '/simplify',
          role: 'optional',
          badge: '1. 任意',
          when: '実装直後に過剰な抽象化や冗長コードが気になる時だけ',
        },
        {
          command: '/diff',
          role: 'required',
          badge: '2. 基本',
          when: 'まず変更差分を自分の目で俯瞰する（毎回推奨）',
        },
        {
          command: '/code-review',
          role: 'recommended',
          badge: '3. 推奨',
          when: 'PR・コミット前にバグや仕様漏れを自動チェック',
        },
        {
          command: '/security-review',
          role: 'optional',
          badge: '4. 任意',
          when: '認証・権限・外部入力・API を触った時だけ',
        },
      ],
      artifacts: ['.claude/skills/<name>/SKILL.md', '.claude/settings.json (Hooks)'],
      checklist: [
        '過剰実装が気になれば /simplify で整え、/diff で変更差分を確認する',
        '/code-review（重要変更は別セッションの敵対レビュー）で仕様漏れ・回帰を検査する',
        '今後も繰り返す作業だけ .claude/skills/<name>/SKILL.md にまとめる',
      ],
      promptRelationNote: '/code-review の代わり／補強として、別セッションで厳しく監査したい時に貼る',
      relatedPromptIds: ['code-adversarial-review', 'claude-skill-authoring'],
      citations: [
        {
          title: 'Commands - Claude Code Docs',
          url: 'https://code.claude.com/docs/en/commands',
          section: 'Before you ship',
          claim: '出荷前に /diff や /code-review（--fix や PR番号指定可）で正確性バグを確認する。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Lessons from building Claude Code: How we use skills',
          url: 'https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/',
          section: 'adversarial-review',
          claim: 'fresh-eyes サブエージェントを起動して批判的にレビューさせる adversarial-review スキルパターンを紹介。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },

    // === 1 -> N ===
    {
      id: 'claude-1toN-understand',
      order: 1,
      phase: 'one-to-n',
      cadence: 'once',
      title: '既存コードベースをサブエージェントで安全に解剖する',
      summary:
        '既存の大きなリポジトリに入る際は、メインコンテキストを大量のファイル読み込みで埋め尽くさないよう、探索をサブエージェントに委任して要約を受け取ります。',
      whyItMatters:
        'コンテキストが肥大化すると context rot（精度低下）が起きるため、調査と実装のコンテキストを分離するのが公式の鉄則です。',
      commandMode: 'single',
      commandGuide: '並列調査を走らせた時の進捗確認用（通常の小規模調査では不要）',
      commands: [
        {
          command: '/tasks',
          role: 'optional',
          badge: '並列時のみ',
          when: 'サブエージェント並列探索の進行状況を確認したい時だけ',
        },
      ],
      checklist: [
        'まず全体アーキテクチャ・エントリポイント・データモデル・テスト実行方法を把握する',
        '大規模調査は「サブエージェントで並列調査して要約だけ返して」と明示する',
        '把握が終わったら /clear して本作業に入るか、引き継ぎダンプを残す',
      ],
      promptRelationNote: '構造把握が終わって /clear する前に知見を引き継ぎメモへ残す時に貼る',
      relatedPromptIds: ['session-handoff-dump', 'long-context-research'],
      citations: [
        {
          title: 'Create custom subagents',
          url: 'https://code.claude.com/docs/en/sub-agents',
          section: 'Overview',
          claim: '探索や監査を独立したサブエージェントコンテキストへ隔離し、要約だけメインへ返すことでコンテキストを保護。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Effective context engineering for AI agents',
          url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
          section: 'Context rot / Sub-agent architectures',
          claim: 'コンテキストは有限の注意予算であり、サブエージェント分離やコンパクションで高シグナルを維持する。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'claude-1toN-audit-config',
      order: 2,
      phase: 'one-to-n',
      cadence: 'periodic',
      title: '既存 CLAUDE.md・Skills を棚卸し＆引き算監査する（/doctor prompt-audit）',
      summary:
        '既存プロジェクトの肥大化した CLAUDE.md や古い指示は精度低下とコスト増の原因になります。/doctor prompt-audit や /claude-api harness-audit で矛盾・陳腐化・旧モデル向け松葉杖を削ぎ落とします。',
      whyItMatters:
        'Anthropic 2026年検証では、モデル進化で不要になった過剰制約や検証儀式を削るだけで平均コスト約23%削減・精度向上することが実測されています。',
      commandMode: 'sequence',
      commandGuide: '通常は「1 → 確認」だけ実行。「任意」は自作ハーネスがある場合のみ',
      commands: [
        {
          command: '/doctor prompt-audit',
          role: 'required',
          badge: '1. 基本',
          when: '既存 CLAUDE.md・Skills の矛盾や古い指示を自動診断',
        },
        {
          command: '/claude-api harness-audit',
          role: 'optional',
          badge: '任意',
          when: 'Agent SDK 等で独自ハーネスを構築している場合のみ',
        },
        {
          command: '/context all',
          role: 'verify',
          badge: '実行後確認',
          when: '削った後に読み込まれているメモリファイル一覧を確認',
        },
      ],
      artifacts: ['CLAUDE.md', '.claude/rules/*.md'],
      checklist: [
        '/doctor prompt-audit（カスタムハーネスは /claude-api harness-audit）で矛盾・古い松葉杖を検出する',
        '200行超の記述やコードから自明な説明を削り、領域限定ルールは .claude/rules/*.md（paths 指定）へ切り出す',
        '例外ゼロの規約は Hooks / permissions.deny へ移し、削除前後の品質とコストを比較する',
      ],
      pitfall: '既存 CLAUDE.md に事故のたび追記し続けて一度も消さない運用は、ルール衝突と注意分散（Context Bloat）を招きます。',
      promptRelationNote: '診断結果をもとに具体的な削除・Hooks 移管案を作らせたい時に貼る',
      primaryPromptId: 'claude-harness-audit',
      relatedPromptIds: ['claude-harness-audit', 'claude-md-setup'],
      citations: [
        {
          title: 'Unhobbling agent harnesses',
          url: 'https://claude.dev/blog/unhobbling-agent-harnesses/',
          section: 'Nine anti-patterns / /doctor prompt-audit & /claude-api harness-audit',
          claim: '不要なハーネス制約・アンチパターンを除去するとコスト削減と精度向上が両立。モデル更新ごとの削除パスと監査コマンドを推奨。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Extend Claude with skills',
          url: 'https://code.claude.com/docs/en/skills',
          section: 'Diagnostics (/doctor prompt-audit)',
          claim: '/doctor prompt-audit が CLAUDE.md・skills・設定の陳腐化や矛盾を監査する（v2.1.283+）。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'claude-1toN-safe-change',
      order: 3,
      phase: 'one-to-n',
      cadence: 'every-task',
      title: '再現テスト先行＆/plan で既存機能を壊さず改修する',
      summary:
        'バグ修正は「エラーログ・再現コマンドをそのまま渡す → 先に失敗する再現テストを書く → 修正してグリーンにする」の順で進めます。中規模以上の変更は必ず /plan を挟みます。',
      whyItMatters:
        '既存プロジェクトでは暗黙の互換性制約が多いため、失敗テストを先に固定することでデグレと推測修正を防げます。',
      commandMode: 'conditional',
      commandGuide: '通常は /plan のみ。/rewind は方針が脱線した緊急時だけ使います',
      commands: [
        {
          command: '/plan',
          role: 'required',
          badge: '基本',
          when: '中規模以上の改修・バグ修正の前に変更計画を合意する',
        },
        {
          command: '/rewind',
          role: 'emergency',
          badge: '脱線時のみ',
          when: '意図しない改変や方針ズレが起きた時だけチェックポイントへ巻き戻す',
        },
      ],
      checklist: [
        'エラーは自分の言葉で要約せず、スタックトレースやログ実物を貼る',
        '後方互換・変更禁止ファイル・既存API維持を制約に明記する',
        '方針がズレたら無理に続けず /rewind でチェックポイントへ巻き戻す',
      ],
      promptRelationNote: '再現テスト先行でバグ修正を依頼する時にそのまま貼る',
      primaryPromptId: 'tdd-bug-fix',
      relatedPromptIds: ['tdd-bug-fix', 'claude-code-verified-build'],
      citations: [
        {
          title: 'Commands - Claude Code Docs',
          url: 'https://code.claude.com/docs/en/commands',
          section: 'When something is wrong',
          claim: '問題が起きたら /rewind でコードと会話をチェックポイントまで安全に巻き戻せる。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Prompt library - Claude Code Docs',
          url: 'https://code.claude.com/docs/en/prompt-library',
          section: 'Debug / Test',
          claim: '実物ログ・再現手段・自己検証テストを明示して修正を進める公式パターン。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'claude-1toN-adversarial-review',
      order: 4,
      phase: 'one-to-n',
      cadence: 'every-task',
      title: '別コンテキストで Spec突合・敵対レビューを通す',
      summary:
        'PR作成前に、設計書・差分を「実装者とは別の批判的レビュアー」視点で監査します。曖昧に「重要なものだけ」と書くと報告を控えてしまうため、具体的な報告基準と網羅性を指定します。',
      whyItMatters:
        'Claude 最新世代では「慎重に重要な問題だけ」と曖昧に絞るとバグを見つけても報告を控える傾向が公式報告されており、明確な基準設計が重要です。',
      commandMode: 'sequence',
      commandGuide: '基本は 1 → 2。3 は認証・API等を触った時だけ（毎回全部は不要）',
      commands: [
        {
          command: '/diff',
          role: 'required',
          badge: '1. 基本',
          when: 'まず自分の目で変更差分を確認する（毎回）',
        },
        {
          command: '/code-review',
          role: 'recommended',
          badge: '2. 推奨',
          when: 'バグ・回帰・仕様漏れを自動レビュー（または下の敵対レビューを使用）',
        },
        {
          command: '/security-review',
          role: 'optional',
          badge: '3. 任意',
          when: '認証・権限・決済・外部入力を触った時だけ重点検査',
        },
      ],
      checklist: [
        '変更差分と仕様書（またはPR目的）を対照させ、抜け漏れ・エッジケースを指摘させる',
        '純粋なスタイル好みは除外し、バグ・競合状態・セキュリティ・回帰リスクに集中させる',
        '重大度＋確信度＋具体的な修正案を出力させる',
      ],
      promptRelationNote: '/code-review の代わり／補強として、別セッションで厳しく敵対レビューする時に貼る',
      primaryPromptId: 'code-adversarial-review',
      relatedPromptIds: ['code-adversarial-review', 'design-doc-adversarial-review'],
      citations: [
        {
          title: 'Prompting Claude Opus 4.8',
          url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-4-8',
          section: 'Code review recall',
          claim: '曖昧な絞り込み指示によるコードレビューの Recall 低下を防ぎ、具体的な報告基準や段階フィルタを推奨。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Best practices for Claude Code',
          url: 'https://code.claude.com/docs/en/best-practices',
          section: 'Review against your spec',
          claim: '実装者とは別の新しいコンテキストで仕様突合レビューを行う手法を推奨。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
    {
      id: 'claude-1toN-hygiene',
      order: 5,
      phase: 'one-to-n',
      cadence: 'every-task',
      title: 'セッション衛生管理（/clear・引き継ぎ）＆足し算・引き算の定期還流',
      summary:
        '1タスク終了ごとに /clear でリフレッシュ。2回指摘した罠は規約化しつつ、モデル更新や節目のタイミングで不要な旧ルールを削除する「引き算パス」もセットで回します。',
      whyItMatters:
        'コンテキストを常にフレッシュに保ち、「本当に効く最小ルールだけ残す」循環を回すほど長期開発の精度とコスト効率が安定します。',
      commandMode: 'pick-one',
      commandGuide: '状況に応じて A か B のどちらか1つだけ実行（両方は不要）',
      commands: [
        {
          command: '/clear',
          role: 'choice',
          badge: 'A / 基本',
          when: '1タスク終わり・別タスクへ移る時（会話をリセット）',
        },
        {
          command: '/compact',
          role: 'optional',
          badge: 'B / 継続時',
          when: '同じ長い作業をそのまま続行したい時だけ履歴を要約圧縮',
        },
      ],
      artifacts: ['CLAUDE.md', '.claude/rules/*.md', '.claude/skills/<name>/SKILL.md'],
      checklist: [
        '無関係な次タスクへ移る前に /clear（長作業は引き継ぎダンプ後に新セッション）',
        '2回以上指摘した罠は CLAUDE.md / .claude/rules/ / Skill へ昇格させる',
        'モデル更新や月次の節目で不要・衝突ルールを削る「引き算パス」を実施する',
      ],
      pitfall: '追加だけで削除しないと、モデル進化後も旧世代向けの細かい制限（松葉杖）が残り性能を抑圧します。',
      promptRelationNote: '/clear する前に未完了タスクの引き継ぎメモを残したい時に貼る',
      primaryPromptId: 'session-handoff-dump',
      relatedPromptIds: ['session-handoff-dump', 'claude-harness-audit', 'claude-skill-authoring'],
      citations: [
        {
          title: 'Commands - Claude Code Docs',
          url: 'https://code.claude.com/docs/en/commands',
          section: 'Between sessions',
          claim: 'タスク間では /clear でプロジェクトメモリを保ったまま新しいタスクへ切り替える。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Unhobbling agent harnesses',
          url: 'https://claude.dev/blog/unhobbling-agent-harnesses/',
          section: 'Periodic pruning on model upgrades',
          claim: 'モデル更新のたびに過去のワークアラウンドを再検証し、不要な制約を削除する運用を推奨。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
  ],
}
