import type { PromptTemplate } from '@/types/prompt'
import { claudeCategories } from './categories'
import { claudeReviewAndSpecTemplates } from './reviewAndSpec'
import { claudeCodeAndAssetsTemplates } from './claudeCodeAndAssets'
import { claudeBusinessAndStructuredTemplates } from './businessAndStructured'

export { claudeCategories }

export const claudeTemplates: PromptTemplate[] = [
  ...claudeReviewAndSpecTemplates,
  ...claudeCodeAndAssetsTemplates,
  ...claudeBusinessAndStructuredTemplates,
]
