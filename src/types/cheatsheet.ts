import type { OfficialCitation } from './citation'
import type { PlatformId } from './prompt'

export type CommandLifecycleStage =
  | 'setup'
  | 'plan'
  | 'execute'
  | 'verify'
  | 'session'

export interface CommandEntry {
  id: string
  command: string
  stage: CommandLifecycleStage
  whenToUse: string
  effect: string
  note?: string
  relatedPromptId?: string
  citation: OfficialCitation
}

export interface AssetFileEntry {
  id: string
  path: string
  scope: 'Workspace (チーム共有)' | 'Global (個人設定)' | 'Workspace / Global'
  role: string
  activationRule: string
  sizeOrLimit?: string
  relatedPromptId?: string
  citation: OfficialCitation
}

export interface DecisionRow {
  id: string
  situation: string
  recommendedAction: string
  why: string
  relatedPromptId?: string
  citation: OfficialCitation
}

export interface DeprecatedEntry {
  id: string
  deprecatedItem: string
  status: string
  replacement: string
  citation: OfficialCitation
}

export interface PlatformCheatsheet {
  platform: PlatformId
  intro: string
  commands: CommandEntry[]
  assetFiles: AssetFileEntry[]
  decisions: DecisionRow[]
  deprecations: DeprecatedEntry[]
}

export interface ComparisonRow {
  id: string
  dimension: string
  claude: string
  agy: string
  citations: OfficialCitation[]
}
