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

  it('detects Claude over-emphasis anti-pattern (CRITICAL / YOU MUST)', () => {
    const tpl = getTemplateById('claude', 'spec-interview')!
    const values = {
      ...tpl.presets[0].values,
      instructions: 'CRITICAL: YOU MUST always obey every word.',
    }
    const rendered = renderPrompt(tpl, values)
    const result = evaluatePrompt(tpl, values, rendered)
    expect(result.checks.some((c) => c.id === 'claude-over-emphasis' && c.severity === 'warn')).toBe(
      true,
    )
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
