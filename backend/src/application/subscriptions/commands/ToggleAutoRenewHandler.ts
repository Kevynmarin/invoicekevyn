import { ICommandHandler } from '../../shared/ICommandHandler';
import { ISubscriptionRepository } from '../../../domain/repositories/ISubscriptionRepository';
import { Subscription } from '../../../domain/entities/Subscription';
import { NotFoundError, ForbiddenError } from '../../../domain/errors/DomainError';

export interface ToggleAutoRenewCommand {
  subscriptionId: string;
  requesterId: string;
  requesterRole: string;
  autoRenew: boolean;
}

export class ToggleAutoRenewHandler implements ICommandHandler<ToggleAutoRenewCommand, Subscription> {
  constructor(private readonly subscriptionRepository: ISubscriptionRepository) {}

  async execute(command: ToggleAutoRenewCommand): Promise<Subscription> {
    const sub = await this.subscriptionRepository.findById(command.subscriptionId);
    if (!sub) throw new NotFoundError('Subscription', command.subscriptionId);

    // Only owner or admin can toggle
    if (command.requesterRole !== 'admin' && sub.userId !== command.requesterId) {
      throw new ForbiddenError('No tienes permiso para modificar esta suscripción');
    }

    command.autoRenew ? sub.enableAutoRenew() : sub.disableAutoRenew();
    await this.subscriptionRepository.update(sub);
    return sub;
  }
}
