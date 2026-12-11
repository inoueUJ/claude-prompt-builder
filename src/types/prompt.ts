import type { OfficialCitation, ProvenanceKind } from './citation'

export type PlatformId = 'claude' | 'agy'

export type OutputFormat = 'markdown' | 'xml'

/**
 * テンプレートの出力記法ポリシー（プラットフォーム固定ではなくタスク性質で定義）
 * - fixed-md: CLAUDE.md / AGENTS.md / SKILL.md など仕様上 Markdown+YAML frontmatter 固定
 * - xml-recommended: 複数文書・Few-shot・System Prompt・生設計書貼付など境界衝突防止のため XML 推奨
 * - flexible-md: 対話・実装・レビュー系。両社公式実態に合わせ Markdown 既定＋任意で XML 切替可
 */
export type FormatPolicy = 'fixed-md' | 'xml-recommended' | 'flexible-md'

export type RendererKind =
  | 'claude-xml'
  | 'claude-long-context'
  | 'claude-system-user'
  | 'claude-few-shot'
  | 'claude-code-task'
  | 'claude-asset-md'
  | 'agy-agent-task'
  | 'agy-browser-verify'
  | 'agy-multi-agent'
  | 'agy-asset-md'

export type OutputArtifactKind = 'prompt' | 'asset'
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'
export type FieldInputType = 'text' | 'textarea' | 'select'

export type QualityRole =
  | 'goal'
  | 'context'
  | 'scope'
  | 'input'
  | 'instructions'
  | 'constraints'
  | 'negative_constraints'
  | 'output_format'
  | 'examples'
  | 'verification'
  | 'metadata'

export interface PromptFieldOption {
  value: string
  label: string
}

export interface PromptFieldDef {
  key: string
  label: string
  type: FieldInputType
  group: string
  required?: boolean
  placeholder?: string
  helpText?: string
  rows?: number
  defaultValue?: string
  options?: PromptFieldOption[]
  outputTag?: string
  outputHeading?: string
  qualityRole?: QualityRole
}

export interface PromptPreset {
  id: string
  label: string
  description: string
  values: Record<string, string>
}

export interface ClaudeGuidance {
  structureLabel: string
  recommendedEffort?: 'low' | 'medium' | 'high' | 'xhigh'
  adaptiveThinkingNote?: string
  targetFilePathTemplate?: string
}

export interface AgyGuidance {
  recommendedCommands?: string[]
  autoPrefixCommand?: string
  recommendedMode?: 'Planning Mode' | 'Fast Mode' | 'Orchestrator' | 'CLI Plan'
  artifactHint?: string
  targetFilePathTemplate?: string
}

export interface PromptCategory {
  id: string
  platform: PlatformId
  label: string
  description: string
  order: number
}

export interface PromptTemplate {
  id: string
  platform: PlatformId
  categoryId: string
  title: string
  shortTitle: string
  summary: string
  tags: string[]
  difficulty: DifficultyLevel
  artifactKind: OutputArtifactKind
  provenance: ProvenanceKind
  provenanceNote?: string
  formatPolicy: FormatPolicy
  renderer: RendererKind
  counterpartId?: { platform: PlatformId; id: string }
  claudeGuidance?: ClaudeGuidance
  agyGuidance?: AgyGuidance
  /**
   * 架空デモを含まず、そのままリポジトリ作業へ貼って即実行できる汎用ベース文（Run 用）
   */
  quickPrompt: string
  /** 即コピー時の短い補足（例: そのまま貼付OK / 対象ファイルだけ置換） */
  quickPromptNote?: string
  fields: PromptFieldDef[]
  presets: PromptPreset[]
  bestPracticeTips: string[]
  citations: OfficialCitation[]
}

export interface RenderSection {
  id: string
  label: string
  content: string
  language?: 'xml' | 'markdown' | 'json'
}

export interface RenderOutput {
  primary: string
  sections?: RenderSection[]
  targetFilePath?: string
}
