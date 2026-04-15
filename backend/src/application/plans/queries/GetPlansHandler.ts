import { IQueryHandler } from '../../shared/ICommandHandler';
import { IPlanRepository } from '../../../domain/repositories/IPlanRepository';
import { Plan } from '../../../domain/entities/Plan';

export interface GetPlansQuery {
  onlyActive?: boolean;
}

export class GetPlansHandler implements IQueryHandler<GetPlansQuery, Plan[]> {
  constructor(private readonly planRepository: IPlanRepository) {}

  async execute(query: GetPlansQuery): Promise<Plan[]> {
    return this.planRepository.findAll(query.onlyActive);
  }
}
