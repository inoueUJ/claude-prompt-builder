import type { PromptTemplate, RenderOutput } from '@/types/prompt'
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

export type RenderOptions = AgyRenderOptions

export function renderPrompt(
  template: PromptTemplate,
  values: Record<string, string>,
  options?: RenderOptions,
): RenderOutput {
  switch (template.renderer) {
    case 'claude-xml':
      return renderClaudeXml(template, values)
    case 'claude-long-context':
      return renderClaudeLongContext(template, values)
    case 'claude-system-user':
      return renderClaudeSystemUser(template, values)
    case 'claude-few-shot':
      return renderClaudeFewShot(template, values)
    case 'claude-code-task':
      return renderClaudeCodeTask(template, values)
    case 'claude-asset-md':
      return renderClaudeAssetMd(template, values)
    case 'agy-agent-task':
      return renderAgyAgentTask(template, values, options)
    case 'agy-browser-verify':
      return renderAgyBrowserVerify(template, values, options)
    case 'agy-multi-agent':
      return renderAgyMultiAgent(template, values, options)
    case 'agy-asset-md':
      return renderAgyAssetMd(template, values)
  }
}
