import type { OutputFormat, PromptTemplate } from '@/types/prompt'
import { formatMarkdownSectionSafe, wrapXml } from './utils'

export interface QuickPromptOptions {
  format?: OutputFormat
  prefixCommandEnabled?: boolean
}

export function getDefaultOutputFormat(template: PromptTemplate): OutputFormat {
  return template.formatPolicy === 'xml-recommended' ? 'xml' : 'markdown'
}

export function canToggleFormat(template: PromptTemplate): boolean {
  if (template.formatPolicy === 'fixed-md') return false
  if (template.formatPolicy === 'flexible-md') return true
  // xml-recommended: allow toggle on general XML prompt templates (e.g. design-doc-adversarial-review),
  // keep specialized multi-document / few-shot / system+user templates XML-structured.
  return template.renderer === 'claude-xml'
}

function headingToTag(heading: string): string {
  const normalized = heading
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
  return normalized || 'section'
}

function convertMarkdownSectionsToXml(body: string): string {
  const lines = body.split('\n')
  const sections: Array<{ heading: string | null; lines: string[] }> = []
  let current: { heading: string | null; lines: string[] } = { heading: null, lines: [] }

  for (const line of lines) {
    const match = line.match(/^##\s+(.+)$/)
    if (match) {
      if (current.heading !== null || current.lines.some((l) => l.trim())) {
        sections.push(current)
      }
      current = { heading: match[1].trim(), lines: [] }
    } else {
      current.lines.push(line)
    }
  }
  if (current.heading !== null || current.lines.some((l) => l.trim())) {
    sections.push(current)
  }

  const hasHeadings = sections.some((s) => s.heading !== null)
  if (!hasHeadings) {
    return wrapXml('instructions', body.trim())
  }

  return sections
    .map((sec) => {
      const content = sec.lines.join('\n').trim()
      if (!sec.heading) return content
      return wrapXml(headingToTag(sec.heading), content)
    })
    .filter(Boolean)
    .join('\n\n')
}

function convertXmlBlocksToMarkdown(body: string): string {
  const tagRegex = /<([a-z0-9_-]+)>\n?([\s\S]*?)\n?<\/\1>/gi
  const parts: string[] = []
  let match: RegExpExecArray | null
  while ((match = tagRegex.exec(body)) !== null) {
    const tag = match[1]
    const content = match[2].trim()
    const heading = tag
      .split('_')
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join(' ')
    parts.push(formatMarkdownSectionSafe(heading, content))
  }
  return parts.length > 0 ? parts.join('\n\n') : body
}

/**
 * Playbook・Catalog・QuickView 用の「架空案件ゼロ・即実行プロンプト」を返す。
 */
export function renderQuickPrompt(
  template: PromptTemplate,
  options?: QuickPromptOptions,
): string {
  const defaultFormat = getDefaultOutputFormat(template)
  const targetFormat = canToggleFormat(template)
    ? (options?.format ?? defaultFormat)
    : defaultFormat

  const prefixCmd = template.agyGuidance?.autoPrefixCommand?.trim() ?? ''
  const includePrefix = options?.prefixCommandEnabled ?? true

  let raw = template.quickPrompt.trim()

  // Strip prefix if quickPrompt already starts with it, then re-attach conditionally
  if (prefixCmd && raw.startsWith(prefixCmd)) {
    raw = raw.slice(prefixCmd.length).trim()
  }

  let body = raw
  if (targetFormat !== defaultFormat) {
    body =
      targetFormat === 'xml'
        ? convertMarkdownSectionsToXml(raw)
        : convertXmlBlocksToMarkdown(raw)
  }

  if (prefixCmd && includePrefix) {
    return `${prefixCmd}\n\n${body}`
  }
  return body
}
