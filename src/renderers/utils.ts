import type { PromptFieldDef, PromptTemplate } from '@/types/prompt'

export function cleanValue(values: Record<string, string>, key: string): string {
  return (values[key] ?? '').trim()
}

export function wrapXml(tag: string, content: string): string {
  return `<${tag}>\n${content}\n</${tag}>`
}

export function formatMarkdownSection(heading: string, content: string): string {
  return `## ${heading}\n${content}`
}

export function resolveTargetFilePath(
  template: PromptTemplate,
  values: Record<string, string>,
): string | undefined {
  const pathTemplate =
    template.claudeGuidance?.targetFilePathTemplate ??
    template.agyGuidance?.targetFilePathTemplate
  if (!pathTemplate) return undefined

  return pathTemplate.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const raw = cleanValue(values, key)
    if (!raw) return `<${key}>`
    return raw
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || `<${key}>`
  })
}

export function getNonEmptyFieldBlocks(
  fields: PromptFieldDef[],
  values: Record<string, string>,
  skipKeys: Set<string> = new Set(),
): Array<{ field: PromptFieldDef; value: string }> {
  const blocks: Array<{ field: PromptFieldDef; value: string }> = []
  for (const field of fields) {
    if (skipKeys.has(field.key)) continue
    const value = cleanValue(values, field.key)
    if (value) {
      blocks.push({ field, value })
    }
  }
  return blocks
}

export function splitBlocksBySeparator(raw: string, separator = '---'): string[] {
  return raw
    .split(new RegExp(`^\\s*${separator}\\s*$`, 'm'))
    .map((part) => part.trim())
    .filter(Boolean)
}
