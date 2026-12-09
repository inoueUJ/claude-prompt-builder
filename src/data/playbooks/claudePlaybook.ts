import type { PlatformPlaybook } from '@/types/playbook'
import { VERIFIED_DATE } from '@/data/platforms'

export const claudePlaybook: PlatformPlaybook = {
  platform: 'claude',
  intro:
    'Claude Code を最大限に活かす鍵は「Claude がコードから読み取れない情報だけを短く伝えること」「自己検証できるチェック手段を渡すこと」「例外ゼロのルールは Hooks/Deny で強制すること」の3点です。新規（0→1）と既存（1→N）で最初の一手が変わります。',
  zeroToOneSummary:
    'いきなり実装に入らず、仕様インタビューで SPEC.md を固め、/init で最小限の CLAUDE.md 土台を作ってから Plan Mode → 検証ループで立ち上げます。',
  oneToNSummary:
    '既存コードベースをサブエージェントで安全に把握し、既存 CLAUDE.md の棚卸し（/init 改善提案・/doctor prompt-audit）と再現テスト駆動で壊さず育てます。',
  steps: [
    // === 0 -> 1 ===
    {
      id: 'claude-0to1-spec',
      order: 1,
      phase: 'zero-to-one',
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
      title: '/init でエージェントが動きやすい初期環境（CLAUDE.md 等）を生成する',
      summary:
        '骨組みができたら /init を実行し、ビルド・テストコマンドや規約を含む CLAUDE.md の叩き台を生成します。対話的に Skills や Hooks まで一気に組みたい場合は環境変数 CLAUDE_CODE_NEW_INIT=1 を使います。',
      whyItMatters:
        '毎ターン同じコマンドや規約を説明する手間をなくし、セッション開始時に必ずプロジェクト固有の前提を読み込ませるためです。',
      commands: ['/init', 'CLAUDE_CODE_NEW_INIT=1 claude  # 対話的にCLAUDE.md/Skills/Hooksを設計', '/context all'],
      artifacts: ['CLAUDE.md'],
      checklist: [
        '/init を実行してスターター CLAUDE.md を生成する',
        '/context all で Memory files 配下に CLAUDE.md が読み込まれているか確認する',
        '個人ローカル専用メモは CLAUDE.local.md に分離し、チーム共有分だけ Git 管理する',
      ],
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
      title: 'CLAUDE.md を 200行未満にスリム化し、MCP・権限を整える',
      summary:
        '自動生成された CLAUDE.md から「コードを読めば分かる説明」を削り、単一テスト実行コマンド・設計上の罠・禁止事項だけに絞ります。続けて /mcp と /permissions を設定します。',
      whyItMatters:
        'CLAUDE.md は毎ターン常時読み込まれるため、長すぎると注意予算（attention budget）を圧迫して肝心のルールが無視されやすくなります。',
      commands: ['/memory', '/mcp', '/permissions'],
      artifacts: ['CLAUDE.md', '.claude/settings.json'],
      checklist: [
        'CLAUDE.md を 200行未満に抑え、コードから自明な記述を削除する',
        '「単一テストファイルの実行方法」「型チェック」「lint」の正確なコマンドを記載する',
        '特定ディレクトリ限定の規約は .claude/rules/*.md（paths指定）に逃がす',
      ],
      pitfall: 'CLAUDE.md に IMPORTANT や MUST を連発して従わせようとするのは公式アンチパターン。例外ゼロの制約は Hooks / Deny ルールへ移します。',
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
      title: 'Plan Mode（/plan）で変更計画を合意し、検証ループ付きで実装する',
      summary:
        '複数ファイルにまたがる機能実装は /plan で編集ブロック状態にしてから設計をレビューし、合意後にテスト・ビルド実行コマンド付きの検証ループで実装させます。',
      whyItMatters:
        '「コードを書かせるだけ」ではなく「自分でテストを走らせて合格証拠を出させる」ことで、品質と自己修復力が一段上がります。',
      commands: ['/plan', '/effort high'],
      checklist: [
        '実装手順を細かく書くより「達成したい成果」と「検証コマンド」を明示する',
        '踏襲すべき既存パターンがあれば @path で具体ファイルを1つ指す',
        'テスト・型チェック・ビルドの実行出力を完了証拠として報告させる',
      ],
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
      title: '出荷前チェック：/simplify → /code-review・敵対レビュー → 資産化',
      summary:
        '実装直後は /simplify で過剰実装を削ぎ落とし、/diff・/code-review や別コンテキストの敵対レビューで欠陥を炙り出します。反復手順は Skill 化します。',
      whyItMatters:
        '書いた本人と同じセッション内だと自分の思い込みを肯定しがちです。別コンテキストの批判的レビューを通すことで見落としを劇的に減らせます。',
      commands: ['/simplify', '/diff', '/code-review', '/security-review'],
      artifacts: ['.claude/skills/<name>/SKILL.md', '.claude/settings.json (Hooks)'],
      checklist: [
        '/simplify で不要な抽象化や冗長コードを整える',
        '/diff と /code-review（または敵対レビュープロンプト）で仕様漏れ・セキュリティを確認する',
        '今後も繰り返す作業は .claude/skills/<name>/SKILL.md にまとめる',
      ],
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
      title: '既存コードベースをサブエージェントで安全に解剖する',
      summary:
        '既存の大きなリポジトリに入る際は、メインコンテキストを大量のファイル読み込みで埋め尽くさないよう、探索をサブエージェントに委任して要約を受け取ります。',
      whyItMatters:
        'コンテキストが肥大化すると context rot（精度低下）が起きるため、調査と実装のコンテキストを分離するのが公式の鉄則です。',
      commands: ['/tasks'],
      checklist: [
        'まず全体アーキテクチャ・エントリポイント・データモデル・テスト実行方法を把握する',
        '大規模調査は「サブエージェントで並列調査して要約だけ返して」と明示する',
        '把握が終わったら /clear して本作業に入るか、引き継ぎダンプを残す',
      ],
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
      title: '既存 CLAUDE.md・Skills を /init と /doctor prompt-audit で棚卸しする',
      summary:
        '既存プロジェクトでは既に CLAUDE.md がある場合も。既存ファイルがある状態で /init を実行すると上書きせず改善案を出してくれます。さらに /doctor prompt-audit で矛盾・陳腐化を診断します。',
      whyItMatters:
        '古いディレクトリ構成や廃止コマンドが残った CLAUDE.md は、エージェントを誤誘導する最大の原因になります。',
      commands: ['/init', '/doctor prompt-audit', '/context all'],
      artifacts: ['CLAUDE.md', '.claude/rules/*.md'],
      checklist: [
        '/doctor prompt-audit で矛盾・古い指示・重複設定を検出する',
        '200行を超えている場合は .claude/rules/*.md（paths 指定）や Skills へ切り出す',
        '「絶対に破ってはいけないルール」は Hooks / permissions.deny へ移す',
      ],
      relatedPromptIds: ['claude-md-setup'],
      citations: [
        {
          title: 'How Claude remembers your project',
          url: 'https://code.claude.com/docs/en/memory',
          section: 'Set up a project CLAUDE.md',
          claim: '既存 CLAUDE.md がある状態で /init を実行すると上書きせず改善案を提案する。',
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
      title: '再現テスト先行＆/plan で既存機能を壊さず改修する',
      summary:
        'バグ修正は「エラーログ・再現コマンドをそのまま渡す → 先に失敗する再現テストを書く → 修正してグリーンにする」の順で進めます。中規模以上の変更は必ず /plan を挟みます。',
      whyItMatters:
        '既存プロジェクトでは暗黙の互換性制約が多いため、失敗テストを先に固定することでデグレと推測修正を防げます。',
      commands: ['/plan', '/rewind'],
      checklist: [
        'エラーは自分の言葉で要約せず、スタックトレースやログ実物を貼る',
        '後方互換・変更禁止ファイル・既存API維持を制約に明記する',
        '方針がズレたら無理に続けず /rewind でチェックポイントへ巻き戻す',
      ],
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
      title: '別コンテキストで Spec突合・敵対レビューを通す',
      summary:
        'PR作成前に、設計書・差分を「実装者とは別の批判的レビュアー」視点で監査します。曖昧に「重要なものだけ」と書くと報告を控えてしまうため、具体的な報告基準と網羅性を指定します。',
      whyItMatters:
        'Claude 最新世代では「慎重に重要な問題だけ」と曖昧に絞るとバグを見つけても報告を控える傾向が公式報告されており、明確な基準設計が重要です。',
      commands: ['/diff', '/code-review', '/security-review'],
      checklist: [
        '変更差分と仕様書（またはPR目的）を対照させ、抜け漏れ・エッジケースを指摘させる',
        '純粋なスタイル好みは除外し、バグ・競合状態・セキュリティ・回帰リスクに集中させる',
        '重大度＋確信度＋具体的な修正案を出力させる',
      ],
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
      title: 'セッション衛生管理（/clear・引き継ぎ）＆2回指摘した学びを規約化',
      summary:
        '1つのタスクが終わったら /clear でリフレッシュ。長い作業を別セッションへ引き継ぐ場合は引き継ぎダンプを作成し、同じ注意を2回した項目は CLAUDE.md か Skill へ昇格させます。',
      whyItMatters:
        'コンテキストを常にフレッシュに保ち、学びをリポジトリへ還元するループが回るほど、既存プロジェクトの開発速度は雪だるま式に上がります。',
      commands: ['/clear', '/compact'],
      artifacts: ['CLAUDE.md', '.claude/rules/*.md', '.claude/skills/<name>/SKILL.md'],
      checklist: [
        '無関係な次タスクへ移る前に /clear を実行する',
        'コンテキストが重くなったら引き継ぎダンプを作って新セッションへ移行する',
        '同じ修正を2回指示した規約を CLAUDE.md / .claude/rules/ / Skill へ追記する',
      ],
      relatedPromptIds: ['session-handoff-dump', 'claude-md-setup', 'claude-skill-authoring'],
      citations: [
        {
          title: 'Commands - Claude Code Docs',
          url: 'https://code.claude.com/docs/en/commands',
          section: 'Between sessions',
          claim: 'タスク間では /clear でプロジェクトメモリを保ったまま新しいタスクへ切り替える。',
          verifiedAt: VERIFIED_DATE,
        },
        {
          title: 'Best practices for Claude Code',
          url: 'https://code.claude.com/docs/en/best-practices',
          section: 'Keep cost and context down',
          claim: 'セッションを小さく保ち、繰り返し必要なチーム手順は Skills へ昇格させる。',
          verifiedAt: VERIFIED_DATE,
        },
      ],
    },
  ],
}
