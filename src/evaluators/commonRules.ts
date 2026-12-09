import type { EvaluationCheckItem } from '@/types/evaluation'
import type { PromptTemplate } from '@/types/prompt'

export interface CommonRuleResult {
  score: number
  checks: EvaluationCheckItem[]
}

export function evaluateCommonRules(
  template: PromptTemplate,
  values: Record<string, string>,
): CommonRuleResult {
  const checks: EvaluationCheckItem[] = []

  const requiredFields = template.fields.filter((f) => f.required)
  const filledRequired = requiredFields.filter((f) => (values[f.key] ?? '').trim().length > 0)
  const requiredRatio =
    requiredFields.length > 0 ? filledRequired.length / requiredFields.length : 1

  if (requiredRatio === 1) {
    checks.push({
      id: 'common-required',
      severity: 'pass',
      title: '必須項目がすべて入力されています',
      detail: `${filledRequired.length}/${requiredFields.length} 項目充足`,
    })
  } else {
    const missingLabels = requiredFields
      .filter((f) => !(values[f.key] ?? '').trim())
      .map((f) => f.label)
      .join('・')
    checks.push({
      id: 'common-required',
      severity: 'warn',
      title: '必須項目が未入力です',
      detail: `未入力: ${missingLabels}`,
    })
  }

  const optionalFields = template.fields.filter((f) => !f.required)
  const filledOptional = optionalFields.filter((f) => (values[f.key] ?? '').trim().length > 0)
  const optionalRatio =
    optionalFields.length > 0 ? Math.min(1, filledOptional.length / Math.max(1, optionalFields.length * 0.7)) : 1

  if (optionalFields.length > 0) {
    if (filledOptional.length === 0) {
      checks.push({
        id: 'common-optional',
        severity: 'tip',
        title: '任意項目（制約・出力形式・検証など）を足すと精度が上がります',
        detail: `任意項目 ${filledOptional.length}/${optionalFields.length} 入力済み`,
      })
    } else {
      checks.push({
        id: 'common-optional',
        severity: 'pass',
        title: 'コンテキスト・制約が補強されています',
        detail: `任意項目 ${filledOptional.length}/${optionalFields.length} 入力済み`,
      })
    }
  }

  const totalChars = Object.values(values)
    .map((v) => v.trim().length)
    .reduce((sum, len) => sum + len, 0)

  let specificityScore = 0
  if (totalChars >= 60) {
    specificityScore = 10
  } else if (totalChars >= 20) {
    specificityScore = 5
    checks.push({
      id: 'common-specificity',
      severity: 'tip',
      title: '入力をもう少し具体化すると再現性が高まります',
      detail: '対象範囲・数値条件・期待フォーマットなどを具体的に書くのが公式推奨です。',
    })
  } else if (totalChars > 0) {
    checks.push({
      id: 'common-specificity',
      severity: 'warn',
      title: '入力が短すぎます',
      detail: '「サンプルを挿入」から具体例を展開して書き換えるのがおすすめです。',
    })
  }

  const score = Math.round(requiredRatio * 40 + optionalRatio * 30 + specificityScore)
  return { score, checks }
}
