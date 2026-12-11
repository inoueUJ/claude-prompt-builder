import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { getTemplateById } from '@/data/registry'
import { useBuilderStore } from '../builderStore'
import { useWorkspaceStore } from '../workspaceStore'

describe('Stateless Pinia Stores', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('isolates drafts per template so switching templates never leaks hidden fields', () => {
    const builder = useBuilderStore()
    const tplA = getTemplateById('claude', 'spec-interview')!
    const tplB = getTemplateById('agy', 'agy-four-part-build')!

    builder.setFieldValue(tplA, 'context', 'Only in Claude spec')
    expect(builder.getFieldValue(tplA, 'context')).toBe('Only in Claude spec')
    expect(builder.getFieldValue(tplB, 'goal')).toBe('')
    expect(Object.keys(builder.getDraft(tplB))).not.toContain('context')
  })

  it('isolates outputFormat per template and honors formatPolicy defaults', () => {
    const builder = useBuilderStore()
    const flexTpl = getTemplateById('claude', 'spec-interview')!
    const xmlTpl = getTemplateById('claude', 'design-doc-adversarial-review')!

    expect(builder.getOutputFormat(flexTpl)).toBe('markdown')
    expect(builder.getOutputFormat(xmlTpl)).toBe('xml')

    builder.setOutputFormat(flexTpl, 'xml')
    expect(builder.getOutputFormat(flexTpl)).toBe('xml')
    expect(builder.getOutputFormat(xmlTpl)).toBe('xml')
  })

  it('resets workspace filters cleanly when platform switches or reset is called', () => {
    const workspace = useWorkspaceStore()
    workspace.setActivePlatform('claude')
    workspace.selectedCategoryId = 'review-spec'
    workspace.searchQuery = '敵対'

    workspace.setActivePlatform('agy')
    expect(workspace.selectedCategoryId).toBe('all')

    workspace.resetCatalogFilters()
    expect(workspace.searchQuery).toBe('')
    expect(workspace.selectedArtifactKind).toBe('all')
    expect(workspace.selectedProvenance).toBe('all')
  })
})
