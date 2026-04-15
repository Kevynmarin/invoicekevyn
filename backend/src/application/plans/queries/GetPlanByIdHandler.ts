import { IQueryHandler } from '../../shared/ICommandHandler';
import { IPlanRepository } from '../../../domain/repositories/IPlanRepository';
import { Plan } from '../../../domain/entities/Plan';
import { NotFoundError } from '../../../domain/errors/DomainError';

export interface GetPlanByIdQuery {
  id: string;
}

export class GetPlanByIdHandler implements IQueryHandler<GetPlanByIdQuery, Plan> {
  constructor(private readonly planRepository: IPlanRepository) {}

  async execute(query: GetPlanByIdQuery): Promise<Plan> {
    const plan = await this.planRepository.findById(query.id);
    if (!plan) throw new NotFoundError('Plan', query.id);
    return plan;
  }
}
