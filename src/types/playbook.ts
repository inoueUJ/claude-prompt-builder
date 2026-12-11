import type { OfficialCitation } from './citation'
import type { PlatformId } from './prompt'

export type PlaybookPhase = 'zero-to-one' | 'one-to-n'

export interface PlaybookStep {
  id: string
  order: number
  phase: PlaybookPhase
  title: string
  summary: string
  whyItMatters: string
  /** 実行する代表コマンドや操作（コピー可能表示） */
  commands?: string[]
  /** 作成・更新する設定ファイルや成果物 */
  artifacts?: string[]
  /** 実行チェックリスト */
  checklist: string[]
  /** 失敗しやすい落とし穴（任意） */
  pitfall?: string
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
  steps: PlaybookStep[]
}
