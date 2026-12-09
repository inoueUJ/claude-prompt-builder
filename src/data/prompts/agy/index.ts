import type { PromptTemplate } from '@/types/prompt'
import { agyCategories } from './categories'
import { agyPlanningAndReviewTemplates } from './planningAndReview'
import { agyDebugAndVerificationTemplates } from './debugAndVerification'
import { agyMultiAgentAndAssetsTemplates } from './multiAgentAndAssets'

export { agyCategories }

export const agyTemplates: PromptTemplate[] = [
  ...agyPlanningAndReviewTemplates,
  ...agyDebugAndVerificationTemplates,
  ...agyMultiAgentAndAssetsTemplates,
]
