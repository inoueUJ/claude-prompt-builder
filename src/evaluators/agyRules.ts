import type { EvaluationCheckItem } from '@/types/evaluation'
import type { PromptTemplate, RenderOutput } from '@/types/prompt'
import type { PlatformRuleResult } from './claudeRules'

const AGY_RULE_MAX_BYTES = 24000
const AGY_RULE_GUIDELINE_LINES = 200

export function evaluateAgyRules(
  template: PromptTemplate,
  values: Record<string, string>,
  rendered: RenderOutput,
): PlatformRuleResult {
  const checks: EvaluationCheckItem[] = []
  let bonus = 0

  if (template.artifactKind === 'prompt') {
    const hasGoal = template.fields.some(
      (f) => f.qualityRole === 'goal' && (values[f.key] ?? '').trim().length > 0,
    )
    const hasScope = template.fields.some(
      (f) => f.qualityRole === 'scope' && (values[f.key] ?? '').trim().length > 0,
    )
    const hasNegConstraints = template.fields.some(
      (f) =>
        (f.qualityRole === 'negative_constraints' || f.qualityRole === 'constraints') &&
        (values[f.key] ?? '').trim().length > 0,
    )
    const hasVerifyField = template.fields.some((f) => f.qualityRole === 'verification')
    const hasVerify = template.fields.some(
      (f) => f.qualityRole === 'verification' && (values[f.key] ?? '').trim().length > 0,
    )

    if (hasGoal && hasScope) {
      bonus += 10
    } else if (hasGoal || hasScope) {
      bonus += 6
    }

    if (hasNegConstraints) {
      checks.push({
        id: 'agy-negative-constraints',
        severity: 'pass',
        title: 'Constraints（変更禁止・境界条件）が指定されています',
        detail: '関係ないファイル改変や不要な依存追加を防ぐAGY公式推奨習慣です。',
      })
    } else {
      checks.push({
        id: 'agy-negative-constraints',
        severity: 'tip',
        title: '必要なら Negative Constraints（触らない箇所・禁止事項）を足せます',
        detail: '例：「既存APIシグネチャを変更しない」「新規npm依存を追加しない」など。',
      })
    }

    if (hasVerifyField) {
      if (hasVerify) {
        bonus += 10
        checks.push({
          id: 'agy-verification',
          severity: 'pass',
          title: '末尾に実行可能な Verification（検証基準）が配置されています',
          detail: 'テスト・ビルド・/browser 確認で「壊れたまま完了」を防ぎます。',
        })
      } else {
        checks.push({
          id: 'agy-verification',
          severity: 'warn',
          title: 'Verification（検証コマンド・完了基準）が未入力です',
          detail:
            'AGY公式ガイドではプロンプト末尾に実行可能な検証ステップ（npm test / /browser確認等）を置くことを強く推奨しています。',
        })
      }
    } else {
      bonus += 10
    }

    // Swarm worker file boundary & Single Agent First check
    if (template.renderer === 'agy-multi-agent' && template.id.includes('swarm')) {
      const workers = (values.workers ?? '').trim()
      if (workers && !/\.|\/|担当|ファイル/.test(workers)) {
        checks.push({
          id: 'agy-swarm-boundary',
          severity: 'tip',
          title: '各ワーカーの排他的担当ファイル/フォルダを明記してください',
          detail: '複数ワーカーが同一ファイルを同時編集して衝突するのを防ぎます。',
        })
      }
    }
  } else {
    // AGY Asset (AGENTS.md / .agents/rules/*.md / SKILL.md)
    const skillName = (values.skill_name ?? '').trim()
    const desc = (values.description ?? '').trim()
    const negTrigger = (values.negative_triggers ?? '').trim()

    if (template.id.includes('skill')) {
      bonus = 20
      if (skillName.length > 64) {
        bonus = Math.max(0, bonus - 10)
        checks.push({
          id: 'agy-skill-name-len',
          severity: 'warn',
          title: `Skill name が ${skillName.length} 文字です（公式推奨上限 64文字）`,
          detail: '短く明確な kebab-case 名にしてください。',
        })
      }
      if (desc.length > 1024) {
        bonus = Math.max(0, bonus - 10)
        checks.push({
          id: 'agy-skill-desc-len',
          severity: 'warn',
          title: `description が ${desc.length} 文字です（公式推奨上限 1,024文字）`,
          detail: 'Progressive Disclosure の発見精度を保つため簡潔に絞ってください。',
        })
      }
      if (negTrigger) {
        checks.push({
          id: 'agy-skill-neg-trigger',
          severity: 'pass',
          title: '誤発火防止の Negative triggers が設定されています',
          detail: '公式推奨の "Don\'t use for..." が frontmatter に組み込まれます。',
        })
      } else {
        checks.push({
          id: 'agy-skill-neg-trigger',
          severity: 'tip',
          title: 'Negative triggers（使わない場面）の追記をおすすめします',
          detail: '似たタスクでの誤発火を防ぐため "Don\'t use for..." を明記するのが公式推奨です。',
        })
      }
      const lineCount = rendered.primary.split('\n').length
      if (lineCount >= 500) {
        bonus = Math.max(0, bonus - 10)
        checks.push({
          id: 'agy-skill-lines',
          severity: 'warn',
          title: `SKILL.md が ${lineCount} 行です（推奨上限 500行未満）`,
          detail: '詳細仕様は references/、実行スクリプトは scripts/ へ分離してください。',
        })
      }
    } else {
      // AGENTS.md or .agents/rules/*.md — Honest 2-tier bloat guard
      const byteLength = new TextEncoder().encode(rendered.primary).length
      const lineCount = rendered.primary.split('\n').length

      if (byteLength > AGY_RULE_MAX_BYTES) {
        bonus = 5
        checks.push({
          id: 'agy-rules-byte-limit',
          severity: 'warn',
          title: `出力が ${byteLength.toLocaleString()} bytes に達しています（公式上限 24 KB / 24,000 bytes）`,
          detail:
            'AGY 公式の 1ファイル上限（24 KB）を超過すると自動切り詰めされます。領域別ルールを .agents/rules/*.md（trigger: glob）へ分割してください。',
        })
      } else if (lineCount > AGY_RULE_GUIDELINE_LINES) {
        bonus = 20
        checks.push({
          id: 'agy-rules-line-guideline',
          severity: 'tip',
          title: `出力が ${lineCount} 行です（実務・研究目安は 200行未満）`,
          detail:
            'AGY 公式上限は 24 KB（共有予算 20,000 tokens）ですが、常時読込ファイルが 200行を超えると注意分散や推論コスト増の原因になりやすいと報告されています（ETH Zurich 研究・実務目安）。領域別ルールは trigger: glob へ分離するのがおすすめです。',
        })
      } else {
        bonus = 20
        checks.push({
          id: 'agy-rules-size-ok',
          severity: 'pass',
          title: `コンパクトなサイズ（${lineCount} 行 · ${byteLength.toLocaleString()} bytes / 上限 24 KB）`,
          detail: 'リポジトリ概要を網羅せず、コードから読めない非標準要件と検証コマンドに絞るのが効果的です。',
        })
      }
    }
  }

  return { score: Math.min(20, bonus), checks }
}
