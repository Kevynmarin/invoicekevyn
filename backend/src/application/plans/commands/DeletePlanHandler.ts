import { ICommandHandler } from '../../shared/ICommandHandler';
import { IPlanRepository } from '../../../domain/repositories/IPlanRepository';
import { NotFoundError } from '../../../domain/errors/DomainError';

export interface DeletePlanCommand {
  id: string;
}

export class DeletePlanHandler implements ICommandHandler<DeletePlanCommand> {
  constructor(private readonly planRepository: IPlanRepository) {}

  async execute(command: DeletePlanCommand): Promise<void> {
    const existing = await this.planRepository.findById(command.id);
    if (!existing) throw new NotFoundError('Plan', command.id);
    await this.planRepository.delete(command.id);
  }
}
