import { describe, it, expect } from 'vitest'
import { getTemplateById } from '@/data/registry'
import { renderPrompt } from '../index'

describe('Prompt Strategy Renderers', () => {
  it('places <documents> before <instructions> in claude-long-context', () => {
    const tpl = getTemplateById('claude', 'long-context-research')!
    const out = renderPrompt(tpl, tpl.presets[0].values)
    const docsPos = out.primary.indexOf('<documents>')
    const instrPos = out.primary.indexOf('<instructions>')
    expect(docsPos).toBeGreaterThanOrEqual(0)
    expect(instrPos).toBeGreaterThan(docsPos)
    expect(out.primary).toContain('<document index="1">')
    expect(out.primary).toContain('<document index="2">')
  })

  it('separates System Prompt and User Prompt sections in claude-system-user', () => {
    const tpl = getTemplateById('claude', 'system-prompt-design')!
    const out = renderPrompt(tpl, tpl.presets[0].values)
    expect(out.sections).toHaveLength(2)
    expect(out.sections?.[0].id).toBe('system')
    expect(out.sections?.[0].content).toContain('<role>')
    expect(out.sections?.[1].id).toBe('user')
    expect(out.sections?.[1].content).toContain('<user_message>')
  })

  it('wraps multiple examples in <examples><example> for claude-few-shot', () => {
    const tpl = getTemplateById('claude', 'few-shot-extraction')!
    const out = renderPrompt(tpl, tpl.presets[0].values)
    expect(out.primary).toContain('<examples>')
    const count = (out.primary.match(/<example>/g) ?? []).length
    expect(count).toBe(3)
  })

  it('places Verification at the end and respects prefixCommandEnabled in agy-agent-task', () => {
    const tpl = getTemplateById('agy', 'agy-goal-autonomous')!
    const withPrefix = renderPrompt(tpl, tpl.presets[0].values, { prefixCommandEnabled: true })
    expect(withPrefix.primary.startsWith('/goal')).toBe(true)
    const goalPos = withPrefix.primary.indexOf('## Goal')
    const verifyPos = withPrefix.primary.indexOf('## Completion Evidence (Verification)')
    expect(verifyPos).toBeGreaterThan(goalPos)

    const withoutPrefix = renderPrompt(tpl, tpl.presets[0].values, { prefixCommandEnabled: false })
    expect(withoutPrefix.primary.startsWith('/goal')).toBe(false)
  })

  it('interpolates targetFilePath and includes Negative triggers in agy-asset-md', () => {
    const tpl = getTemplateById('agy', 'agy-skill-authoring')!
    const out = renderPrompt(tpl, tpl.presets[0].values)
    expect(out.targetFilePath).toBe('.agents/skills/release-readiness-check/SKILL.md')
    expect(out.primary).toContain('name: release-readiness-check')
    expect(out.primary).toContain("Don't use for")
  })

  it('supports both root AGENTS.md (no frontmatter) and modular .agents/rules/ in agy-rules-setup', () => {
    const tpl = getTemplateById('agy', 'agy-rules-setup')!
    const rootOut = renderPrompt(tpl, tpl.presets[0].values)
    expect(rootOut.targetFilePath).toBe('AGENTS.md')
    expect(rootOut.primary.startsWith('---')).toBe(false)
    expect(rootOut.primary).toContain('# Workspace Rules (AGENTS.md)')

    const modularOut = renderPrompt(tpl, tpl.presets[1].values)
    expect(modularOut.targetFilePath).toBe('.agents/rules/vue-frontend.md')
    expect(modularOut.primary.startsWith('---')).toBe(true)
    expect(modularOut.primary).toContain('trigger: glob')
  })
})
