import type { OfficialCitation } from './citation'
import type { PlatformId } from './prompt'

export type PlaybookPhase = 'zero-to-one' | 'one-to-n'

export type PlaybookCommandMode = 'sequence' | 'pick-one' | 'conditional' | 'single'

export type PlaybookCommandRole =
  | 'required'
  | 'recommended'
  | 'optional'
  | 'choice'
  | 'verify'
  | 'emergency'

export type PlaybookStepCadence = 'once' | 'every-task' | 'periodic'

export interface PlaybookCommandItem {
  /** コピーしてそのまま実行するコマンド本体 */
  command: string
  /** 必須度・位置づけ（視覚的な識別に利用） */
  role: PlaybookCommandRole
  /** 短い表示バッジ（例: "1. 基本", "2. 推奨", "任意", "A / 通常", "脱線時のみ"） */
  badge: string
  /** どういうときに打つかを1行で明示 */
  when: string
}

export interface PlaybookStep {
  id: string
  order: number
  phase: PlaybookPhase
  /** このステップを実行する頻度（初回のみ／初回・定期／毎タスク） */
  cadence: PlaybookStepCadence
  title: string
  summary: string
  whyItMatters: string
  /** コマンド群の実行ルール（順番／択一／該当時のみ／単一） */
  commandMode?: PlaybookCommandMode
  /** コマンド見出しに添える1行の判断ガイド */
  commandGuide?: string
  /** 実行する代表コマンドや操作（条件・役割付き） */
  commands?: PlaybookCommandItem[]
  /** 作成・更新する設定ファイルや成果物 */
  artifacts?: string[]
  /** 実行チェックリスト */
  checklist: string[]
  /** 失敗しやすい落とし穴（任意） */
  pitfall?: string
  /** 上記コマンドと即実行プロンプトの関係・使うタイミングの1行ガイド */
  promptRelationNote?: string
  /** ステップ内で即コピー表示する主役プロンプトID（省略時は relatedPromptIds[0]） */
  primaryPromptId?: string
  /** このステップで直結して使えるプロンプトテンプレートID */
  relatedPromptIds: string[]
  /** 一次根拠となる公式ドキュメント出典（1件以上必須） */
  citations: OfficialCitation[]
}

export interface PlatformPlaybook {
  platform: PlatformId
  intro: string
  zeroToOneSummary: string
  oneToNSummary: string
  /** 0→1 の進め方1行ガイド */
  zeroToOneFlowNote: string
  /** 1→N の進め方1行ガイド */
  oneToNFlowNote: string
  steps: PlaybookStep[]
}
