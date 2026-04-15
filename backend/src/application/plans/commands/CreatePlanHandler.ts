import { v4 as uuidv4 } from 'uuid';
import { ICommandHandler } from '../../shared/ICommandHandler';
import { CreatePlanCommand } from './CreatePlanCommand';
import { IPlanRepository } from '../../../domain/repositories/IPlanRepository';
import { Plan } from '../../../domain/entities/Plan';

export class CreatePlanHandler implements ICommandHandler<CreatePlanCommand, Plan> {
  constructor(private readonly planRepository: IPlanRepository) {}

  async execute(command: CreatePlanCommand): Promise<Plan> {
    const now = new Date();
    const plan = Plan.create({
      id: uuidv4(),
      name: command.name,
      tier: command.tier,
      price: command.price,
      features: command.features,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    await this.planRepository.save(plan);
    return plan;
  }
}
