import type { EvaluationCheckItem } from '@/types/evaluation'
import type { PromptTemplate, RenderOutput } from '@/types/prompt'
import { splitBlocksBySeparator } from '@/renderers/utils'

export interface PlatformRuleResult {
  score: number
  checks: EvaluationCheckItem[]
}

export function evaluateClaudeRules(
  template: PromptTemplate,
  values: Record<string, string>,
  rendered: RenderOutput,
): PlatformRuleResult {
  const checks: EvaluationCheckItem[] = []
  let bonus = 0

  const combinedText = rendered.primary

  // Asset line limit check (CLAUDE.md < 200 lines, SKILL.md < 500 lines)
  if (template.renderer === 'claude-asset-md') {
    const lineCount = combinedText.split('\n').length
    const isClaudeMd = rendered.targetFilePath === 'CLAUDE.md'
    const limit = isClaudeMd ? 200 : 500
    if (lineCount > limit) {
      bonus += 5
      checks.push({
        id: 'claude-asset-lines',
        severity: 'warn',
        title: `出力が ${lineCount} 行に達しています（公式推奨上限 ${limit} 行未満）`,
        detail: isClaudeMd
          ? 'CLAUDE.md は200行未満に保ち、詳細な手順は Skills や .claude/rules/（paths指定）へ分離するのが公式推奨です。'
          : 'SKILL.md は500行未満に保ち、詳細リファレンスは別ファイル（1階層まで）へ分離してください。',
      })
    } else {
      bonus += 20
      checks.push({
        id: 'claude-asset-lines',
        severity: 'pass',
        title: `簡潔なサイズ（${lineCount} 行 / 目安 ${limit} 行未満）を保っています`,
        detail: '常時読込の注意予算を圧迫しない高シグナルな構成です。',
      })
    }
    return { score: Math.min(20, bonus), checks }
  }

  // Few-shot count check
  if (template.renderer === 'claude-few-shot') {
    const count = splitBlocksBySeparator(values.examples ?? '').length
    if (count >= 3) {
      bonus += 20
      checks.push({
        id: 'claude-fewshot-count',
        severity: 'pass',
        title: `Multishot 例が ${count} 件含まれています`,
        detail: '公式推奨の 3〜5 例を満たしています。',
      })
    } else {
      bonus += 10
      checks.push({
        id: 'claude-fewshot-count',
        severity: 'tip',
        title: `Few-shot 例が ${count} 件です（3〜5例推奨）`,
        detail: 'エッジケースを含む 3〜5 例を `---` 区切りで入れると出力形式が安定します。',
      })
    }
    return { score: Math.min(20, bonus), checks }
  }

  // Long Context ordering check
  if (template.renderer === 'claude-long-context') {
    const hasDocs = (values.documents ?? '').trim().length > 0
    if (hasDocs) {
      bonus += 20
      checks.push({
        id: 'claude-long-context-order',
        severity: 'pass',
        title: '資料を最上部・指示を最下部に配置済みです',
        detail: 'Long Context 公式推奨順序で自動レンダリングされています。',
      })
    }
    return { score: Math.min(20, bonus), checks }
  }

  // General Claude prompt: minimal required fields already earn strong baseline without forcing optional bloat
  const hasContextOrFormat = template.fields.some(
    (f) =>
      (f.qualityRole === 'context' || f.qualityRole === 'output_format') &&
      (values[f.key] ?? '').trim().length > 0,
  )
  if (hasContextOrFormat) {
    bonus += 20
    checks.push({
      id: 'claude-context-format',
      severity: 'pass',
      title: '背景（Why）または出力形式が明示されています',
      detail: 'Claude 公式ベストプラクティスに沿った明確な指示構造です。',
    })
  } else {
    bonus += 15
    checks.push({
      id: 'claude-context-format',
      severity: 'tip',
      title: '必要なら背景（なぜ必要か）や出力形式を添えられます',
      detail: 'シンプルに伝わる場合は未入力のままで構いません。',
    })
  }

  return { score: Math.min(20, bonus), checks }
}
