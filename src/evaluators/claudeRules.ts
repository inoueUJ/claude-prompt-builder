import type { EvaluationCheckItem } from '@/types/evaluation'
import type { PromptTemplate, RenderOutput } from '@/types/prompt'
import { splitBlocksBySeparator } from '@/renderers/utils'

export interface PlatformRuleResult {
  score: number
  checks: EvaluationCheckItem[]
}

const OVER_EMPHASIS_PATTERN = /\b(CRITICAL|YOU MUST|ALWAYS MUST|NEVER EVER)\b|絶対に従え|必ず厳守せよ/i
const VERBATIM_THINKING_PATTERN = /<thinking>.*出力|<thinking>タグで思考過程|output your <thinking>/i

export function evaluateClaudeRules(
  template: PromptTemplate,
  values: Record<string, string>,
  rendered: RenderOutput,
): PlatformRuleResult {
  const checks: EvaluationCheckItem[] = []
  let bonus = 0

  const combinedText = rendered.primary

  // Context / Motivation (Why) or Output format
  const hasContextOrFormat = template.fields.some(
    (f) =>
      (f.qualityRole === 'context' || f.qualityRole === 'output_format') &&
      (values[f.key] ?? '').trim().length > 0,
  )
  if (hasContextOrFormat) {
    bonus += 10
    checks.push({
      id: 'claude-context-format',
      severity: 'pass',
      title: '背景（Why）または出力形式が明示されています',
      detail: 'Claude公式ベストプラクティスに沿った明確な指示構造です。',
    })
  } else {
    checks.push({
      id: 'claude-context-format',
      severity: 'tip',
      title: '背景（なぜ必要か）または出力形式を添えると安定します',
      detail: '禁止事項の理由や望む出力構造を示すと意図を正確に一般化できます。',
    })
  }

  // Few-shot count check
  if (template.renderer === 'claude-few-shot') {
    const count = splitBlocksBySeparator(values.examples ?? '').length
    if (count >= 3) {
      bonus += 10
      checks.push({
        id: 'claude-fewshot-count',
        severity: 'pass',
        title: `Multishot 例が ${count} 件含まれています`,
        detail: '公式推奨の 3〜5 例を満たしています。',
      })
    } else {
      checks.push({
        id: 'claude-fewshot-count',
        severity: 'tip',
        title: `Few-shot 例が ${count} 件です（3〜5例推奨）`,
        detail: 'エッジケースを含む 3〜5 例を `---` 区切りで入れると出力形式が安定します。',
      })
    }
  } else if (template.renderer === 'claude-long-context') {
    const hasDocs = (values.documents ?? '').trim().length > 0
    if (hasDocs) {
      bonus += 10
      checks.push({
        id: 'claude-long-context-order',
        severity: 'pass',
        title: '資料を最上部・指示を最下部に配置済みです',
        detail: 'Long Context 公式推奨順序で自動レンダリングされています。',
      })
    }
  } else {
    bonus += 10
  }

  // Anti-pattern: over-emphasis in Claude 4.5+
  if (OVER_EMPHASIS_PATTERN.test(combinedText)) {
    bonus = Math.max(0, bonus - 5)
    checks.push({
      id: 'claude-over-emphasis',
      severity: 'warn',
      title: '過度な強調表現（CRITICAL / YOU MUST 等）を検出しました',
      detail:
        'Claude 4.5/4.6以降はシステム指示への感度が高く、強い命令口調は過剰トリガーの原因になるため通常の表現へ緩和するのが公式推奨です。',
    })
  }

  // Anti-pattern: verbatim <thinking> extraction
  if (VERBATIM_THINKING_PATTERN.test(combinedText)) {
    bonus = Math.max(0, bonus - 5)
    checks.push({
      id: 'claude-thinking-extraction',
      severity: 'warn',
      title: '本文への <thinking> 逐語出力指示を検出しました',
      detail:
        '最新世代のClaudeでは内部推論の逐語抽出が拒否リスクになり得ます。APIの Adaptive Thinking または簡潔な根拠要約を求める表現にしてください。',
    })
  }

  // Asset line limit check (CLAUDE.md < 200 lines, SKILL.md < 500 lines)
  if (template.renderer === 'claude-asset-md') {
    const lineCount = combinedText.split('\n').length
    const isClaudeMd = rendered.targetFilePath === 'CLAUDE.md'
    const limit = isClaudeMd ? 200 : 500
    if (lineCount > limit) {
      checks.push({
        id: 'claude-asset-lines',
        severity: 'warn',
        title: `出力が ${lineCount} 行に達しています（推奨上限 ${limit} 行未満）`,
        detail: isClaudeMd
          ? 'CLAUDE.md は200行未満に保ち、詳細な手順は Skills や .claude/rules/ へ分離するのが公式推奨です。'
          : 'SKILL.md は500行未満に保ち、詳細リファレンスは別ファイルへ分離してください。',
      })
    }
  }

  return { score: Math.min(20, bonus), checks }
}
