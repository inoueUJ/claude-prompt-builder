import type { EvaluationCheckItem } from '@/types/evaluation'
import type { PromptTemplate, RenderOutput } from '@/types/prompt'

export interface CommonRuleResult {
  score: number
  checks: EvaluationCheckItem[]
}

const BOOSTER_WORDS_PATTERN =
  /\b(CRITICAL|YOU MUST|ALWAYS MUST|NEVER EVER|IMPORTANT|BE EXTRA CAREFUL)\b|絶対に従え|必ず厳守せよ/i
const VERIFICATION_RITUAL_PATTERN =
  /毎ステップ.*再確認|毎アクション.*確認|ツール.*毎回.*レビュー|double[- ]?check after every (step|action|tool)/i
const VERBATIM_THINKING_PATTERN =
  /<thinking>.*出力|<thinking>タグで思考過程|output your <thinking>/i
const MANDATORY_SUBAGENT_PATTERN =
  /必ず.*サブエージェント.*確認|must always (delegate|spawn|consult) a sub-?agent/i
const DETERMINISTIC_IN_RULES_PATTERN =
  /必ず.*(フォーマット|lint|テストを実行)|絶対に.*読まない|always run .* before (finish|stop|commit)/i

export function evaluateCommonRules(
  template: PromptTemplate,
  values: Record<string, string>,
  rendered?: RenderOutput,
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

  // Optional fields are intentionally 0-penalty (subtraction aesthetics: don't force context bloat)
  const optionalFields = template.fields.filter((f) => !f.required)
  const filledOptional = optionalFields.filter((f) => (values[f.key] ?? '').trim().length > 0)
  if (optionalFields.length > 0) {
    if (filledOptional.length === 0) {
      checks.push({
        id: 'common-optional',
        severity: 'tip',
        title: '任意項目は未入力のままでも実行できます（減点なし）',
        detail: `任意項目 ${filledOptional.length}/${optionalFields.length}。必要な制約や条件だけ追記してください。`,
      })
    } else {
      checks.push({
        id: 'common-optional',
        severity: 'pass',
        title: '必要な任意コンテキストが補強されています',
        detail: `任意項目 ${filledOptional.length}/${optionalFields.length} 入力済み`,
      })
    }
  }

  const totalChars = Object.values(values)
    .map((v) => v.trim().length)
    .reduce((sum, len) => sum + len, 0)

  // Concise high-signal input (>= 20 chars) earns full specificity points without encouraging bloat
  let specificityScore = 0
  if (totalChars >= 20) {
    specificityScore = 15
  } else if (totalChars > 0) {
    checks.push({
      id: 'common-specificity',
      severity: 'warn',
      title: '入力が短すぎます',
      detail: '対象やゴールを1文以上書くか、「記入例を挿入」から具体例を展開してください。',
    })
  }

  // Cross-platform 2026 harness anti-pattern checks (primary-evidence-backed only)
  const combinedText = rendered?.primary ?? Object.values(values).join('\n')
  let antiPatternPenalty = 0

  if (BOOSTER_WORDS_PATTERN.test(combinedText)) {
    antiPatternPenalty += 8
    checks.push({
      id: 'harness-booster-words',
      severity: 'warn',
      title: 'ブースター語句（CRITICAL / IMPORTANT / YOU MUST 等）を検出しました',
      detail:
        'Anthropic 2026年検証では強調語が未較正な推論コスト増（+11%）や過剰トリガーを招くと報告されています。通常の表現に緩和し、推論の深さは effort / /boost で制御してください。',
    })
  }

  if (VERIFICATION_RITUAL_PATTERN.test(combinedText)) {
    antiPatternPenalty += 8
    checks.push({
      id: 'harness-verification-ritual',
      severity: 'warn',
      title: '過剰な中間検証儀式（毎ステップ／毎ツール再確認）を検出しました',
      detail:
        '毎アクション後の再確認指示はコスト +23%〜+89% 増に対し精度改善なしと報告されています。検証は完了時の最終チェック（テスト/Diff/E2E）に集約してください。',
    })
  }

  if (VERBATIM_THINKING_PATTERN.test(combinedText)) {
    antiPatternPenalty += 8
    checks.push({
      id: 'harness-thinking-extraction',
      severity: 'warn',
      title: '本文への <thinking> 逐語出力指示を検出しました',
      detail:
        '最新世代モデルでは内部推論の逐語抽出が拒否リスクや不要コストになります。Adaptive Thinking または簡潔な根拠要約を求める表現にしてください。',
    })
  }

  if (MANDATORY_SUBAGENT_PATTERN.test(combinedText)) {
    antiPatternPenalty += 8
    checks.push({
      id: 'harness-mandatory-subagent',
      severity: 'warn',
      title: 'サブエージェントへの必須委任表現を検出しました',
      detail:
        '事実確認の必須委任は重複調査でコスト +55% 増と報告されています。Single Agent First を基本とし、委任は「利用可能」に留めてください。',
    })
  }

  // Non-penalizing guidance: zero-exception enforcement inside Rules .md -> move to Hooks
  if (
    template.artifactKind === 'asset' &&
    (rendered?.targetFilePath === 'CLAUDE.md' || rendered?.targetFilePath === 'AGENTS.md') &&
    DETERMINISTIC_IN_RULES_PATTERN.test(combinedText)
  ) {
    checks.push({
      id: 'harness-deterministic-hook-tip',
      severity: 'tip',
      title: '例外ゼロの強制規約は Hooks / Deny ルールへ移管できます',
      detail:
        'CLAUDE.md / AGENTS.md は非決定論的です。自動フォーマットや完了前チェック強制は .claude/settings.json（Hooks）または .agents/hooks.json へ移すと確実です。',
    })
  }

  // Non-penalizing guidance: long recurring constraints in interactive prompt -> Layer your instructions
  if (template.artifactKind === 'prompt') {
    const constraintLines = template.fields
      .filter((f) => f.qualityRole === 'constraints' || f.qualityRole === 'negative_constraints')
      .map((f) => (values[f.key] ?? '').trim())
      .join('\n')
      .split('\n')
      .filter((l) => l.trim().length > 0)
    if (constraintLines.length >= 6) {
      checks.push({
        id: 'harness-layer-instructions-tip',
        severity: 'tip',
        title: '毎セッション繰り返す規約は Rules / Skills 層へ分離できます',
        detail:
          '制約が複数項目にわたる場合、常設規約を CLAUDE.md / AGENTS.md / .agents/rules/ へ逃がすと、各ターンのプロンプトをゴールと検証だけに絞れます。',
      })
    }
  }

  const score = Math.max(0, Math.round(requiredRatio * 65 + specificityScore - antiPatternPenalty))
  return { score, checks }
}
