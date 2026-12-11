import type { OutputFormat, PromptTemplate, RenderOutput } from '@/types/prompt'
import {
  cleanValue,
  formatMarkdownSection,
  formatMarkdownSectionSafe,
  getNonEmptyFieldBlocks,
  resolveTargetFilePath,
  splitBlocksBySeparator,
  wrapXml,
} from './utils'

export function renderClaudeXml(
  template: PromptTemplate,
  values: Record<string, string>,
  format: OutputFormat = 'xml',
): RenderOutput {
  const blocks = getNonEmptyFieldBlocks(template.fields, values)
  if (format === 'markdown') {
    const primary = blocks
      .map(({ field, value }) =>
        formatMarkdownSectionSafe(field.outputHeading ?? field.label, value),
      )
      .join('\n\n')
    return { primary }
  }
  const primary = blocks
    .map(({ field, value }) => wrapXml(field.outputTag ?? field.key, value))
    .join('\n\n')
  return { primary }
}

export function renderClaudeLongContext(
  template: PromptTemplate,
  values: Record<string, string>,
): RenderOutput {
  const parts: string[] = []
  const rawDocs = cleanValue(values, 'documents')
  if (rawDocs) {
    const docs = splitBlocksBySeparator(rawDocs)
    const renderedDocs = docs
      .map((doc, idx) => {
        const lines = doc.split('\n')
        const firstLine = lines[0]?.trim() ?? ''
        const hasSourceHeader = /^source\s*:/i.test(firstLine)
        const source = hasSourceHeader
          ? firstLine.replace(/^source\s*:/i, '').trim()
          : `Document ${idx + 1}`
        const body = hasSourceHeader ? lines.slice(1).join('\n').trim() : doc
        return [
          `  <document index="${idx + 1}">`,
          `    <source>${source}</source>`,
          `    <document_content>`,
          body,
          `    </document_content>`,
          `  </document>`,
        ].join('\n')
      })
      .join('\n')
    parts.push(`<documents>\n${renderedDocs}\n</documents>`)
  }

  // Long Context best practice: place documents at top, instructions/query at bottom
  const remaining = getNonEmptyFieldBlocks(template.fields, values, new Set(['documents']))
  for (const { field, value } of remaining) {
    parts.push(wrapXml(field.outputTag ?? field.key, value))
  }

  return { primary: parts.join('\n\n') }
}

export function renderClaudeSystemUser(
  template: PromptTemplate,
  values: Record<string, string>,
): RenderOutput {
  const systemKeys = new Set(['role', 'background', 'behavior_rules', 'escalation_policy', 'output_format'])
  const systemParts: string[] = []
  const userParts: string[] = []

  for (const field of template.fields) {
    const val = cleanValue(values, field.key)
    if (!val) continue
    const block = wrapXml(field.outputTag ?? field.key, val)
    if (systemKeys.has(field.key)) {
      systemParts.push(block)
    } else {
      userParts.push(block)
    }
  }

  const systemContent = systemParts.join('\n\n')
  const userContent = userParts.join('\n\n')

  const combined = [
    systemContent ? `=== SYSTEM PROMPT ===\n${systemContent}` : '',
    userContent ? `=== USER PROMPT ===\n${userContent}` : '',
  ]
    .filter(Boolean)
    .join('\n\n')

  return {
    primary: combined,
    sections: [
      { id: 'system', label: 'System Prompt', content: systemContent, language: 'xml' },
      { id: 'user', label: 'User Prompt', content: userContent, language: 'xml' },
    ],
  }
}

export function renderClaudeFewShot(
  template: PromptTemplate,
  values: Record<string, string>,
): RenderOutput {
  const parts: string[] = []
  for (const field of template.fields) {
    const val = cleanValue(values, field.key)
    if (!val) continue
    if (field.key === 'examples') {
      const items = splitBlocksBySeparator(val)
      const wrapped = items.map((ex) => `  <example>\n${ex}\n  </example>`).join('\n')
      parts.push(`<examples>\n${wrapped}\n</examples>`)
    } else {
      parts.push(wrapXml(field.outputTag ?? field.key, val))
    }
  }
  return { primary: parts.join('\n\n') }
}

export function renderClaudeCodeTask(
  template: PromptTemplate,
  values: Record<string, string>,
  format: OutputFormat = 'markdown',
): RenderOutput {
  const blocks = getNonEmptyFieldBlocks(template.fields, values)
  if (format === 'xml') {
    const primary = blocks
      .map(({ field, value }) => wrapXml(field.outputTag ?? field.key, value))
      .join('\n\n')
    return { primary }
  }
  const primary = blocks
    .map(({ field, value }) => formatMarkdownSectionSafe(field.outputHeading ?? field.label, value))
    .join('\n\n')
  return { primary }
}

export function renderClaudeAssetMd(
  template: PromptTemplate,
  values: Record<string, string>,
): RenderOutput {
  const targetFilePath = resolveTargetFilePath(template, values)
  const frontmatterKeys = new Set(['skill_name', 'description', 'disable_model_invocation', 'paths'])
  const frontmatterLines: string[] = []

  const skillName = cleanValue(values, 'skill_name')
  const description = cleanValue(values, 'description')
  const disableAuto = cleanValue(values, 'disable_model_invocation')
  const paths = cleanValue(values, 'paths')

  if (skillName) frontmatterLines.push(`name: ${skillName}`)
  if (description) frontmatterLines.push(`description: ${description}`)
  if (disableAuto === 'true') frontmatterLines.push(`disable-model-invocation: true`)
  if (paths) frontmatterLines.push(`paths: ${paths}`)

  const bodyBlocks = getNonEmptyFieldBlocks(template.fields, values, frontmatterKeys)
  const sections: string[] = []

  if (frontmatterLines.length > 0) {
    sections.push(`---\n${frontmatterLines.join('\n')}\n---`)
  }

  const projectTitle = cleanValue(values, 'project_title')
  if (projectTitle) {
    sections.push(`# ${projectTitle}`)
  }

  for (const { field, value } of bodyBlocks) {
    if (field.key === 'project_title') continue
    sections.push(formatMarkdownSection(field.outputHeading ?? field.label, value))
  }

  return {
    primary: sections.join('\n\n'),
    targetFilePath,
  }
}
