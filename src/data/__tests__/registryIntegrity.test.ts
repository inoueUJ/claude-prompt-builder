import { describe, it, expect } from 'vitest'
import {
  ALL_CATEGORIES,
  ALL_CHEATSHEETS,
  ALL_PLAYBOOKS,
  ALL_TEMPLATES,
  collectAllCitations,
  getTemplateById,
  getTemplatesByPlatform,
} from '../registry'
import { LEGACY_ROUTE_REDIRECTS } from '../legacyRedirects'
import { renderPrompt, renderQuickPrompt } from '@/renderers'

describe('SSOT Registry Integrity', () => {
  it('has 13 Claude templates and 13 AGY templates (26 total)', () => {
    expect(getTemplatesByPlatform('claude')).toHaveLength(13)
    expect(getTemplatesByPlatform('agy')).toHaveLength(13)
    expect(ALL_TEMPLATES).toHaveLength(26)
  })

  it('has unique (platform, id) pairs and valid category references', () => {
    const seen = new Set<string>()
    for (const tpl of ALL_TEMPLATES) {
      const composite = `${tpl.platform}:${tpl.id}`
      expect(seen.has(composite), `Duplicate template ID: ${composite}`).toBe(false)
      seen.add(composite)

      const validCategoryIds = ALL_CATEGORIES[tpl.platform].map((c) => c.id)
      expect(
        validCategoryIds,
        `Invalid categoryId "${tpl.categoryId}" on ${composite}`,
      ).toContain(tpl.categoryId)
    }
  })

  it('ensures every template has a ready-to-run quickPrompt free of fictitious demo apps', () => {
    const forbiddenDemoMarkers = ['社内ナレッジ検索ツール', 'CloudDesk', 'sku_102']
    for (const tpl of ALL_TEMPLATES) {
      expect(
        tpl.quickPrompt.trim().length,
        `Empty quickPrompt on ${tpl.platform}:${tpl.id}`,
      ).toBeGreaterThan(30)
      const renderedQuick = renderQuickPrompt(tpl, { prefixCommandEnabled: true })
      expect(renderedQuick).not.toContain('<undefined>')
      for (const marker of forbiddenDemoMarkers) {
        expect(
          renderedQuick,
          `Fictitious demo marker "${marker}" leaked into quickPrompt on ${tpl.platform}:${tpl.id}`,
        ).not.toContain(marker)
      }
    }
  })

  it('ensures every template preset uses valid field keys and renders non-empty output', () => {
    for (const tpl of ALL_TEMPLATES) {
      expect(tpl.presets.length, `Missing presets on ${tpl.platform}:${tpl.id}`).toBeGreaterThan(0)
      const fieldKeys = new Set(tpl.fields.map((f) => f.key))

      for (const preset of tpl.presets) {
        for (const key of Object.keys(preset.values)) {
          expect(
            fieldKeys.has(key),
            `Preset "${preset.id}" on ${tpl.platform}:${tpl.id} has unknown field key "${key}"`,
          ).toBe(true)
        }
        const rendered = renderPrompt(tpl, preset.values, { prefixCommandEnabled: true })
        expect(
          rendered.primary.trim().length,
          `Empty render for ${tpl.platform}:${tpl.id}`,
        ).toBeGreaterThan(0)
        expect(rendered.primary).not.toContain('<undefined>')
      }
    }
  })

  it('has bidirectional valid counterpartId links', () => {
    for (const tpl of ALL_TEMPLATES) {
      if (!tpl.counterpartId) continue
      const peer = getTemplateById(tpl.counterpartId.platform, tpl.counterpartId.id)
      expect(peer, `Broken counterpartId on ${tpl.platform}:${tpl.id}`).toBeDefined()
      expect(peer?.counterpartId?.platform).toBe(tpl.platform)
      expect(peer?.counterpartId?.id).toBe(tpl.id)
    }
  })

  it('ensures all playbook and cheatsheet relatedPromptIds and primaryPromptId resolve to real templates', () => {
    for (const platform of ['claude', 'agy'] as const) {
      for (const step of ALL_PLAYBOOKS[platform].steps) {
        if (step.primaryPromptId) {
          expect(
            step.relatedPromptIds,
            `primaryPromptId "${step.primaryPromptId}" not in relatedPromptIds on ${step.id}`,
          ).toContain(step.primaryPromptId)
        }
        for (const id of step.relatedPromptIds) {
          expect(
            getTemplateById(platform, id),
            `Broken relatedPromptId "${id}" in playbook step ${step.id}`,
          ).toBeDefined()
        }
      }
      const cs = ALL_CHEATSHEETS[platform]
      for (const entry of [...cs.commands, ...cs.assetFiles, ...cs.decisions]) {
        if (entry.relatedPromptId) {
          expect(
            getTemplateById(platform, entry.relatedPromptId),
            `Broken relatedPromptId "${entry.relatedPromptId}" in cheatsheet ${entry.id}`,
          ).toBeDefined()
        }
      }
    }
  })

  it('ensures every playbook command and cheatsheet item explicitly states when/how to use it', () => {
    for (const platform of ['claude', 'agy'] as const) {
      const pb = ALL_PLAYBOOKS[platform]
      expect(pb.zeroToOneFlowNote.trim().length).toBeGreaterThan(5)
      expect(pb.oneToNFlowNote.trim().length).toBeGreaterThan(5)

      for (const step of pb.steps) {
        expect(['once', 'every-task', 'periodic']).toContain(step.cadence)
        if (step.commands?.length) {
          expect(step.commandMode, `Missing commandMode on ${step.id}`).toBeDefined()
          for (const item of step.commands) {
            expect(item.command.trim().length, `Empty command on ${step.id}`).toBeGreaterThan(0)
            expect(item.badge.trim().length, `Empty badge on ${step.id}:${item.command}`).toBeGreaterThan(0)
            expect(item.when.trim().length, `Empty when on ${step.id}:${item.command}`).toBeGreaterThan(4)
          }
        }
      }

      const cs = ALL_CHEATSHEETS[platform]
      for (const cmd of cs.commands) {
        expect(['core', 'situational', 'emergency']).toContain(cmd.frequency)
      }
      for (const file of cs.assetFiles) {
        expect(['start-here', 'grow-later', 'strict-only']).toContain(file.adoptionTiming)
      }
    }
  })

  it('ensures all legacy redirects point to valid routes/templates', () => {
    for (const redir of LEGACY_ROUTE_REDIRECTS) {
      if (redir.to === '/compare') continue
      const match = redir.to.match(/^\/(claude|agy)\/prompts\/(.+)$/)
      expect(match, `Unexpected legacy target ${redir.to}`).not.toBeNull()
      if (match) {
        const [, platform, id] = match
        expect(
          getTemplateById(platform as 'claude' | 'agy', id),
          `Legacy redirect target missing: ${redir.to}`,
        ).toBeDefined()
      }
    }
  })

  it('ensures every citation across the app has valid https URL, section heading, claim, and date', () => {
    const all = collectAllCitations()
    expect(all.length).toBeGreaterThan(50)
    for (const { citation, sourceId } of all) {
      expect(citation.url, `Invalid URL in ${sourceId}`).toMatch(/^https:\/\//)
      expect(citation.section.trim().length, `Empty section in ${sourceId}`).toBeGreaterThan(0)
      expect(citation.claim.trim().length, `Empty claim in ${sourceId}`).toBeGreaterThan(0)
      expect(citation.verifiedAt, `Invalid verifiedAt in ${sourceId}`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })
})
