import type { OfficialCitation } from './citation'
import type { PlatformId } from './prompt'

export type CommandLifecycleStage =
  | 'setup'
  | 'plan'
  | 'execute'
  | 'verify'
  | 'session'

export type CommandFrequency = 'core' | 'situational' | 'emergency'

export type AssetAdoptionTiming = 'start-here' | 'grow-later' | 'strict-only'

export interface CommandEntry {
  id: string
  command: string
  stage: CommandLifecycleStage
  /** 使用頻度・優先度（基本／必要時のみ／脱線時） */
  frequency: CommandFrequency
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
  /** 導入タイミング（最初はこの1つだけ／規模が育ったら／例外ゼロ規約が出たら） */
  adoptionTiming: AssetAdoptionTiming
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
  kind?: 'deprecated' | 'anti-pattern'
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

export interface HarnessQuadrant {
  id: string
  axisTiming: 'Feedforward（事前ガイド）' | 'Feedback（事後検証）'
  axisNature: 'Computational（決定的・高速）' | 'Inferential（確率的・LLM判断）'
  title: string
  summary: string
  claudeExamples: string
  agyExamples: string
}

export interface HarnessAntiPatternRow {
  id: string
  antiPattern: string
  measuredHarm: string
  alternative: string
  citations: OfficialCitation[]
}
