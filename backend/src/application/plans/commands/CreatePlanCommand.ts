import { PlanFeatures, PlanTier } from '../../../domain/entities/Plan';

export interface CreatePlanCommand {
  name: string;
  tier: PlanTier;
  price: number;
  features: PlanFeatures;
}
