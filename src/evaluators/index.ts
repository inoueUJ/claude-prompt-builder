import type { PromptEvaluationResult } from '@/types/evaluation'
import type { PromptTemplate, RenderOutput } from '@/types/prompt'
import { evaluateCommonRules } from './commonRules'
import { evaluateClaudeRules } from './claudeRules'
import { evaluateAgyRules } from './agyRules'

export function evaluatePrompt(
  template: PromptTemplate,
  values: Record<string, string>,
  rendered: RenderOutput,
): PromptEvaluationResult {
  const hasAnyInput = Object.values(values).some((v) => v.trim().length > 0)
  if (!hasAnyInput) {
    return {
      score: 0,
      grade: 'C',
      summary:
        '左のフォームに入力するか「記入例を挿入」を押すと、公式基準とハーネスアンチパターン観点で診断します。',
      checks: [],
    }
  }

  const common = evaluateCommonRules(template, values, rendered)
  const platform =
    template.platform === 'claude'
      ? evaluateClaudeRules(template, values, rendered)
      : evaluateAgyRules(template, values, rendered)

  const allChecks = [...common.checks, ...platform.checks]
  const hasMissingRequired = allChecks.some(
    (c) => c.id === 'common-required' && c.severity === 'warn',
  )

  let score = Math.max(0, Math.min(100, common.score + platform.score))
  if (hasMissingRequired) {
    score = Math.min(score, 74)
  }

  const grade: 'A' | 'B' | 'C' = score >= 80 ? 'A' : score >= 55 ? 'B' : 'C'

  const summary = hasMissingRequired
    ? '必須項目が未入力です。不足している項目を埋めてから実行してください。'
    : grade === 'A'
      ? '過不足のない高シグナル構成です。このまま実行できます（不要な任意項目は空のままでOK）。'
      : grade === 'B'
        ? '基本構成は良好です。警告項目を見直すとさらに精度とコスト効率が上がります。'
        : '必須項目または警告されたアンチパターン表現の見直しをおすすめします。'

  return {
    score,
    grade,
    summary,
    checks: allChecks,
  }
}
