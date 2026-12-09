export type EvaluationSeverity = 'pass' | 'warn' | 'tip'

export interface EvaluationCheckItem {
  id: string
  severity: EvaluationSeverity
  title: string
  detail: string
}

export interface PromptEvaluationResult {
  score: number
  grade: 'A' | 'B' | 'C'
  summary: string
  checks: EvaluationCheckItem[]
}
