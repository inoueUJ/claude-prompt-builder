import type { OfficialCitation } from '@/types/citation'
import type { PlatformCheatsheet } from '@/types/cheatsheet'
import type { PlatformPlaybook } from '@/types/playbook'
import type { PlatformId, PromptCategory, PromptTemplate } from '@/types/prompt'
import { claudeCategories, claudeTemplates } from './prompts/claude'
import { agyCategories, agyTemplates } from './prompts/agy'
import { claudePlaybook } from './playbooks/claudePlaybook'
import { agyPlaybook } from './playbooks/agyPlaybook'
import { claudeCheatsheet } from './cheatsheets/claudeCheatsheet'
import { agyCheatsheet } from './cheatsheets/agyCheatsheet'
import { HARNESS_ANTIPATTERN_ROWS, PLATFORM_COMPARISON_ROWS } from './cheatsheets/comparison'

export const ALL_CATEGORIES: Record<PlatformId, PromptCategory[]> = {
  claude: claudeCategories,
  agy: agyCategories,
}

export const ALL_TEMPLATES: PromptTemplate[] = [...claudeTemplates, ...agyTemplates]

export const ALL_PLAYBOOKS: Record<PlatformId, PlatformPlaybook> = {
  claude: claudePlaybook,
  agy: agyPlaybook,
}

export const ALL_CHEATSHEETS: Record<PlatformId, PlatformCheatsheet> = {
  claude: claudeCheatsheet,
  agy: agyCheatsheet,
}

export function isValidPlatform(value: unknown): value is PlatformId {
  return value === 'claude' || value === 'agy'
}

export function getTemplatesByPlatform(platform: PlatformId): PromptTemplate[] {
  return ALL_TEMPLATES.filter((t) => t.platform === platform)
}

export function getCategoriesByPlatform(platform: PlatformId): PromptCategory[] {
  return ALL_CATEGORIES[platform]
}

export function getTemplateById(
  platform: PlatformId,
  id: string,
): PromptTemplate | undefined {
  return ALL_TEMPLATES.find((t) => t.platform === platform && t.id === id)
}

export function getCounterpartTemplate(template: PromptTemplate): PromptTemplate | undefined {
  if (!template.counterpartId) return undefined
  return getTemplateById(template.counterpartId.platform, template.counterpartId.id)
}

export function getPlaybookByPlatform(platform: PlatformId): PlatformPlaybook {
  return ALL_PLAYBOOKS[platform]
}

export function getCheatsheetByPlatform(platform: PlatformId): PlatformCheatsheet {
  return ALL_CHEATSHEETS[platform]
}

export interface CitationUsage {
  citation: OfficialCitation
  sourceKind: 'playbook' | 'cheatsheet' | 'prompt' | 'comparison'
  sourceId: string
  platform: PlatformId | 'both'
}

/**
 * アプリ全体の一次出典を収集（比較ガイドの参照一覧・整合性テスト・ドキュメント監視で利用）
 */
export function collectAllCitations(): CitationUsage[] {
  const results: CitationUsage[] = []

  for (const platform of ['claude', 'agy'] as const) {
    for (const step of ALL_PLAYBOOKS[platform].steps) {
      for (const citation of step.citations) {
        results.push({ citation, sourceKind: 'playbook', sourceId: step.id, platform })
      }
    }
    const cs = ALL_CHEATSHEETS[platform]
    for (const c of cs.commands) {
      results.push({ citation: c.citation, sourceKind: 'cheatsheet', sourceId: c.id, platform })
    }
    for (const f of cs.assetFiles) {
      results.push({ citation: f.citation, sourceKind: 'cheatsheet', sourceId: f.id, platform })
    }
    for (const d of cs.decisions) {
      results.push({ citation: d.citation, sourceKind: 'cheatsheet', sourceId: d.id, platform })
    }
    for (const dep of cs.deprecations) {
      results.push({ citation: dep.citation, sourceKind: 'cheatsheet', sourceId: dep.id, platform })
    }
  }

  for (const tpl of ALL_TEMPLATES) {
    for (const citation of tpl.citations) {
      results.push({
        citation,
        sourceKind: 'prompt',
        sourceId: `${tpl.platform}:${tpl.id}`,
        platform: tpl.platform,
      })
    }
  }

  for (const row of PLATFORM_COMPARISON_ROWS) {
    for (const citation of row.citations) {
      results.push({ citation, sourceKind: 'comparison', sourceId: row.id, platform: 'both' })
    }
  }

  for (const row of HARNESS_ANTIPATTERN_ROWS) {
    for (const citation of row.citations) {
      results.push({ citation, sourceKind: 'comparison', sourceId: row.id, platform: 'both' })
    }
  }

  return results
}

export function getUniqueCitationsByPlatform(
  platform: PlatformId,
): OfficialCitation[] {
  const seen = new Set<string>()
  const list: OfficialCitation[] = []
  for (const entry of collectAllCitations()) {
    if (entry.platform !== platform && entry.platform !== 'both') continue
    if (
      entry.platform === 'both' &&
      ((platform === 'claude' && !entry.citation.url.includes('claude') && !entry.citation.url.includes('anthropic')) ||
        (platform === 'agy' && !entry.citation.url.includes('antigravity') && !entry.citation.url.includes('google')))
    ) {
      continue
    }
    if (!seen.has(entry.citation.url)) {
      seen.add(entry.citation.url)
      list.push(entry.citation)
    }
  }
  return list
}

export function getCrossPlatformResearchCitations(): OfficialCitation[] {
  const seen = new Set<string>()
  const list: OfficialCitation[] = []
  for (const entry of collectAllCitations()) {
    const u = entry.citation.url
    const isVendorDoc =
      u.includes('claude.') ||
      u.includes('anthropic.com') ||
      u.includes('antigravity.google') ||
      u.includes('google.dev') ||
      u.includes('cloud.google.com')
    if (isVendorDoc) continue
    if (!seen.has(u)) {
      seen.add(u)
      list.push(entry.citation)
    }
  }
  return list
}
