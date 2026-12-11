import { describe, it, expect } from 'vitest'
import { getTemplateById } from '@/data/registry'
import { renderPrompt } from '@/renderers'
import { evaluatePrompt } from '../index'

describe('Rule-based Quality Evaluator', () => {
  it('scores well-filled preset as Rank A (80+)', () => {
    const tpl = getTemplateById('agy', 'agy-four-part-build')!
    const rendered = renderPrompt(tpl, tpl.presets[0].values)
    const result = evaluatePrompt(tpl, tpl.presets[0].values, rendered)
    expect(result.score).toBeGreaterThanOrEqual(80)
    expect(result.grade).toBe('A')
  })

  it('scores concise minimal required-only prompt as Rank A without forcing optional bloat', () => {
    const tpl = getTemplateById('claude', 'claude-code-verified-build')!
    const minimalValues = {
      outcome: '検索入力にクリアボタンを追加する。',
      references: '',
      constraints: '',
      verification: 'npm run type-check と npm run test:unit -- --run を実行する。',
    }
    const rendered = renderPrompt(tpl, minimalValues)
    const result = evaluatePrompt(tpl, minimalValues, rendered)
    expect(result.grade).toBe('A')
    expect(result.score).toBeGreaterThanOrEqual(85)
    expect(result.checks.some((c) => c.id === 'common-optional' && c.severity === 'tip')).toBe(true)
  })

  it('detects 2026 harness anti-patterns across platforms (booster words, verification rituals, mandatory subagent)', () => {
    const tpl = getTemplateById('claude', 'spec-interview')!
    const values = {
      ...tpl.presets[0].values,
      instructions:
        'IMPORTANT: CRITICAL: YOU MUST double-check after every tool call and must always delegate a subagent.',
    }
    const rendered = renderPrompt(tpl, values)
    const result = evaluatePrompt(tpl, values, rendered)
    expect(result.checks.some((c) => c.id === 'harness-booster-words' && c.severity === 'warn')).toBe(true)
    expect(result.checks.some((c) => c.id === 'harness-verification-ritual' && c.severity === 'warn')).toBe(true)
    expect(result.checks.some((c) => c.id === 'harness-mandatory-subagent' && c.severity === 'warn')).toBe(true)
  })

  it('applies honest two-tier AGENTS.md bloat checks (tip at >200 lines, warn at >24 KB)', () => {
    const tpl = getTemplateById('agy', 'agy-rules-setup')!
    const over200Lines = Array.from({ length: 210 }, (_, i) => `- rule ${i}`).join('\n')
    const values200 = {
      ...tpl.presets[0].values,
      conventions: over200Lines,
    }
    const rendered200 = renderPrompt(tpl, values200)
    const res200 = evaluatePrompt(tpl, values200, rendered200)
    expect(res200.checks.some((c) => c.id === 'agy-rules-line-guideline' && c.severity === 'tip')).toBe(true)
    expect(res200.grade).toBe('A')

    const over24KB = 'a'.repeat(25000)
    const values24KB = {
      ...tpl.presets[0].values,
      conventions: over24KB,
    }
    const rendered24KB = renderPrompt(tpl, values24KB)
    const res24KB = evaluatePrompt(tpl, values24KB, rendered24KB)
    expect(res24KB.checks.some((c) => c.id === 'agy-rules-byte-limit' && c.severity === 'warn')).toBe(true)
  })

  it('warns and caps grade below A when AGY required verification is missing', () => {
    const tpl = getTemplateById('agy', 'agy-four-part-build')!
    const values = { ...tpl.presets[0].values, verification: '' }
    const rendered = renderPrompt(tpl, values)
    const result = evaluatePrompt(tpl, values, rendered)
    expect(result.checks.some((c) => c.id === 'agy-verification' && c.severity === 'warn')).toBe(
      true,
    )
    expect(result.grade).not.toBe('A')
    expect(result.score).toBeLessThanOrEqual(74)
    expect(result.summary).toContain('必須項目が未入力')
  })

  it('does not falsely inflate score on non-XML inequalities (fixing legacy < bug)', () => {
    const tpl = getTemplateById('agy', 'agy-four-part-build')!
    const values = { goal: 'a < b < c < d < e < f', scope: '', constraints: '', verification: '' }
    const rendered = renderPrompt(tpl, values)
    const result = evaluatePrompt(tpl, values, rendered)
    expect(result.grade).not.toBe('A')
  })
})
