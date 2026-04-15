import { ICommandHandler } from '../../shared/ICommandHandler';
import { IPlanRepository } from '../../../domain/repositories/IPlanRepository';
import { Plan, PlanFeatures, PlanTier } from '../../../domain/entities/Plan';
import { NotFoundError } from '../../../domain/errors/DomainError';

export interface UpdatePlanCommand {
  id: string;
  name?: string;
  tier?: PlanTier;
  price?: number;
  features?: PlanFeatures;
  isActive?: boolean;
}

export class UpdatePlanHandler implements ICommandHandler<UpdatePlanCommand, Plan> {
  constructor(private readonly planRepository: IPlanRepository) {}

  async execute(command: UpdatePlanCommand): Promise<Plan> {
    const existing = await this.planRepository.findById(command.id);
    if (!existing) throw new NotFoundError('Plan', command.id);

    const updated = Plan.create({
      id: existing.id,
      name: command.name ?? existing.name,
      tier: command.tier ?? existing.tier,
      price: command.price ?? existing.price,
      features: command.features ?? existing.features,
      isActive: command.isActive ?? existing.isActive,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
    });

    await this.planRepository.update(updated);
    return updated;
  }
}
