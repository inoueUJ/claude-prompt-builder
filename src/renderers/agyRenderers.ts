import type { OutputFormat, PromptTemplate, RenderOutput } from '@/types/prompt'
import {
  cleanValue,
  formatMarkdownSection,
  formatMarkdownSectionSafe,
  getNonEmptyFieldBlocks,
  resolveTargetFilePath,
  wrapXml,
} from './utils'

export interface AgyRenderOptions {
  prefixCommandEnabled?: boolean
  format?: OutputFormat
}

function getPrefixLine(template: PromptTemplate, options?: AgyRenderOptions): string {
  const enabled = options?.prefixCommandEnabled ?? true
  if (!enabled) return ''
  return template.agyGuidance?.autoPrefixCommand?.trim() ?? ''
}

export function renderAgyAgentTask(
  template: PromptTemplate,
  values: Record<string, string>,
  options?: AgyRenderOptions,
): RenderOutput {
  const prefix = getPrefixLine(template, options)
  const format = options?.format ?? 'markdown'
  const verificationField = template.fields.find((f) => f.qualityRole === 'verification')
  const skipKeys = new Set<string>(verificationField ? [verificationField.key] : [])
  const blocks = getNonEmptyFieldBlocks(template.fields, values, skipKeys)

  const sections: string[] = []
  if (prefix) sections.push(prefix)

  for (const { field, value } of blocks) {
    sections.push(
      format === 'xml'
        ? wrapXml(field.outputTag ?? field.key, value)
        : formatMarkdownSectionSafe(field.outputHeading ?? field.label, value),
    )
  }

  // AGY best practice: always place executable verification steps at the end
  if (verificationField) {
    const verifyVal = cleanValue(values, verificationField.key)
    if (verifyVal) {
      sections.push(
        format === 'xml'
          ? wrapXml(verificationField.outputTag ?? 'verification', verifyVal)
          : formatMarkdownSectionSafe(verificationField.outputHeading ?? 'Verification', verifyVal),
      )
    }
  }

  return { primary: sections.join('\n\n') }
}

export function renderAgyBrowserVerify(
  template: PromptTemplate,
  values: Record<string, string>,
  options?: AgyRenderOptions,
): RenderOutput {
  const prefix = getPrefixLine(template, options)
  const format = options?.format ?? 'markdown'
  const browserKeys = new Set(['target_url', 'viewports', 'browser_steps', 'verification'])
  const baseBlocks = getNonEmptyFieldBlocks(template.fields, values, browserKeys)

  const sections: string[] = []
  if (prefix) sections.push(prefix)

  for (const { field, value } of baseBlocks) {
    sections.push(
      format === 'xml'
        ? wrapXml(field.outputTag ?? field.key, value)
        : formatMarkdownSectionSafe(field.outputHeading ?? field.label, value),
    )
  }

  const browserLines: string[] = []
  const targetUrl = cleanValue(values, 'target_url')
  const viewports = cleanValue(values, 'viewports')
  const steps = cleanValue(values, 'browser_steps')
  const verification = cleanValue(values, 'verification')

  if (targetUrl) browserLines.push(`- URL: ${targetUrl}`)
  if (viewports) browserLines.push(`- Viewport: ${viewports}`)
  if (steps) browserLines.push(`\n### 操作・確認手順\n${steps}`)
  if (verification) browserLines.push(`\n### 完了・合格基準（Walkthrough添付）\n${verification}`)

  if (browserLines.length > 0) {
    const body = browserLines.join('\n')
    sections.push(
      format === 'xml' ? wrapXml('browser_verification', body) : `## Browser Verification\n${body}`,
    )
  }

  return { primary: sections.join('\n\n') }
}

export function renderAgyMultiAgent(
  template: PromptTemplate,
  values: Record<string, string>,
  options?: AgyRenderOptions,
): RenderOutput {
  const prefix = getPrefixLine(template, options)
  const format = options?.format ?? 'markdown'
  const blocks = getNonEmptyFieldBlocks(template.fields, values)
  const sections: string[] = []
  if (prefix) sections.push(prefix)
  for (const { field, value } of blocks) {
    sections.push(
      format === 'xml'
        ? wrapXml(field.outputTag ?? field.key, value)
        : formatMarkdownSectionSafe(field.outputHeading ?? field.label, value),
    )
  }
  return { primary: sections.join('\n\n') }
}

export function renderAgyAssetMd(
  template: PromptTemplate,
  values: Record<string, string>,
): RenderOutput {
  const outputTarget = cleanValue(values, 'output_target')
  const isRootAgentsMd = outputTarget === 'agents_md'
  const targetFilePath = isRootAgentsMd ? 'AGENTS.md' : resolveTargetFilePath(template, values)

  const frontmatterKeys = new Set([
    'output_target',
    'rule_name',
    'trigger',
    'globs',
    'skill_name',
    'description',
    'negative_triggers',
  ])

  const frontmatterLines: string[] = []
  if (!isRootAgentsMd) {
    const trigger = cleanValue(values, 'trigger')
    const globs = cleanValue(values, 'globs')
    const skillName = cleanValue(values, 'skill_name')
    const description = cleanValue(values, 'description')
    const negativeTriggers = cleanValue(values, 'negative_triggers')

    if (skillName) frontmatterLines.push(`name: ${skillName}`)
    if (trigger) frontmatterLines.push(`trigger: ${trigger}`)
    if (trigger === 'glob' && globs) frontmatterLines.push(`globs: ${globs}`)

    if (description || negativeTriggers) {
      const mergedDesc = [
        description,
        negativeTriggers
          ? `Don't use for ${negativeTriggers.replace(/^Don't use for\s*/i, '')}`
          : '',
      ]
        .filter(Boolean)
        .join(' ')
      frontmatterLines.push(`description: ${mergedDesc}`)
    }
  }

  const bodyBlocks = getNonEmptyFieldBlocks(template.fields, values, frontmatterKeys)
  const sections: string[] = []

  if (frontmatterLines.length > 0) {
    sections.push(`---\n${frontmatterLines.join('\n')}\n---`)
  }

  if (isRootAgentsMd) {
    sections.push('# Workspace Rules (AGENTS.md)')
  } else {
    const projectTitle = cleanValue(values, 'project_title')
    if (projectTitle) {
      sections.push(`# ${projectTitle}`)
    }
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
