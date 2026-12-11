import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getDefaultOutputFormat } from '@/renderers'
import type { OutputFormat, PlatformId, PromptPreset, PromptTemplate } from '@/types/prompt'

function makeTemplateKey(platform: PlatformId, id: string): string {
  return `${platform}:${id}`
}

/**
 * 完全ステートレス（localStorage 不使用）のビルダー下書きストア。
 * テンプレートごとに draft を分離保持するため、別テンプレート切替時のフィールド漏洩を防ぎます。
 */
export const useBuilderStore = defineStore('builder', () => {
  const drafts = ref<Record<string, Record<string, string>>>({})
  const commandPrefixEnabled = ref<Record<string, boolean>>({})
  const formatOverrides = ref<Record<string, OutputFormat>>({})

  const ensureDraft = (template: PromptTemplate): Record<string, string> => {
    const key = makeTemplateKey(template.platform, template.id)
    if (!drafts.value[key]) {
      const initial: Record<string, string> = {}
      for (const field of template.fields) {
        initial[field.key] = field.defaultValue ?? ''
      }
      drafts.value[key] = initial
    }
    if (commandPrefixEnabled.value[key] === undefined) {
      commandPrefixEnabled.value[key] = Boolean(template.agyGuidance?.autoPrefixCommand)
    }
    return drafts.value[key]
  }

  const getDraft = (template: PromptTemplate): Record<string, string> => {
    return ensureDraft(template)
  }

  const getFieldValue = (template: PromptTemplate, fieldKey: string): string => {
    const draft = ensureDraft(template)
    return draft[fieldKey] ?? ''
  }

  const setFieldValue = (template: PromptTemplate, fieldKey: string, value: string) => {
    const draft = ensureDraft(template)
    draft[fieldKey] = value
  }

  const applyPreset = (template: PromptTemplate, preset: PromptPreset) => {
    const key = makeTemplateKey(template.platform, template.id)
    const next: Record<string, string> = {}
    for (const field of template.fields) {
      next[field.key] = preset.values[field.key] ?? field.defaultValue ?? ''
    }
    drafts.value[key] = next
  }

  const resetDraft = (template: PromptTemplate) => {
    const key = makeTemplateKey(template.platform, template.id)
    const cleared: Record<string, string> = {}
    for (const field of template.fields) {
      cleared[field.key] = field.defaultValue ?? ''
    }
    drafts.value[key] = cleared
  }

  const isCommandPrefixEnabled = (template: PromptTemplate): boolean => {
    const key = makeTemplateKey(template.platform, template.id)
    if (commandPrefixEnabled.value[key] === undefined) {
      commandPrefixEnabled.value[key] = Boolean(template.agyGuidance?.autoPrefixCommand)
    }
    return commandPrefixEnabled.value[key]
  }

  const setCommandPrefixEnabled = (template: PromptTemplate, enabled: boolean) => {
    const key = makeTemplateKey(template.platform, template.id)
    commandPrefixEnabled.value[key] = enabled
  }

  const getOutputFormat = (template: PromptTemplate): OutputFormat => {
    const key = makeTemplateKey(template.platform, template.id)
    return formatOverrides.value[key] ?? getDefaultOutputFormat(template)
  }

  const setOutputFormat = (template: PromptTemplate, format: OutputFormat) => {
    const key = makeTemplateKey(template.platform, template.id)
    formatOverrides.value[key] = format
  }

  return {
    drafts,
    commandPrefixEnabled,
    formatOverrides,
    getDraft,
    getFieldValue,
    setFieldValue,
    applyPreset,
    resetDraft,
    isCommandPrefixEnabled,
    setCommandPrefixEnabled,
    getOutputFormat,
    setOutputFormat,
  }
})
