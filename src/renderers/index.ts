import type { OutputFormat, PromptTemplate, RenderOutput } from '@/types/prompt'
import {
  renderClaudeAssetMd,
  renderClaudeCodeTask,
  renderClaudeFewShot,
  renderClaudeLongContext,
  renderClaudeSystemUser,
  renderClaudeXml,
} from './claudeRenderers'
import {
  renderAgyAgentTask,
  renderAgyAssetMd,
  renderAgyBrowserVerify,
  renderAgyMultiAgent,
  type AgyRenderOptions,
} from './agyRenderers'
import { canToggleFormat, getDefaultOutputFormat, renderQuickPrompt } from './quickPrompt'

export { canToggleFormat, getDefaultOutputFormat, renderQuickPrompt }

export interface RenderOptions extends AgyRenderOptions {
  format?: OutputFormat
}

export function renderPrompt(
  template: PromptTemplate,
  values: Record<string, string>,
  options?: RenderOptions,
): RenderOutput {
  const defaultFormat = getDefaultOutputFormat(template)
  const effectiveFormat: OutputFormat = canToggleFormat(template)
    ? (options?.format ?? defaultFormat)
    : defaultFormat

  switch (template.renderer) {
    case 'claude-xml':
      return renderClaudeXml(template, values, effectiveFormat)
    case 'claude-long-context':
      return renderClaudeLongContext(template, values)
    case 'claude-system-user':
      return renderClaudeSystemUser(template, values)
    case 'claude-few-shot':
      return renderClaudeFewShot(template, values)
    case 'claude-code-task':
      return renderClaudeCodeTask(template, values, effectiveFormat)
    case 'claude-asset-md':
      return renderClaudeAssetMd(template, values)
    case 'agy-agent-task':
      return renderAgyAgentTask(template, values, { ...options, format: effectiveFormat })
    case 'agy-browser-verify':
      return renderAgyBrowserVerify(template, values, { ...options, format: effectiveFormat })
    case 'agy-multi-agent':
      return renderAgyMultiAgent(template, values, { ...options, format: effectiveFormat })
    case 'agy-asset-md':
      return renderAgyAssetMd(template, values)
  }
}
