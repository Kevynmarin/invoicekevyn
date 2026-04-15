import { ICommandHandler } from '../../shared/ICommandHandler';
import { ISubscriptionRepository } from '../../../domain/repositories/ISubscriptionRepository';
import { NotFoundError, ForbiddenError } from '../../../domain/errors/DomainError';

export interface CancelSubscriptionCommand {
  subscriptionId: string;
  requesterId: string;
  requesterRole: string;
}

export class CancelSubscriptionHandler implements ICommandHandler<CancelSubscriptionCommand> {
  constructor(private readonly subscriptionRepository: ISubscriptionRepository) {}

  async execute(command: CancelSubscriptionCommand): Promise<void> {
    const subscription = await this.subscriptionRepository.findById(command.subscriptionId);
    if (!subscription) throw new NotFoundError('Subscription', command.subscriptionId);

    const isOwner = subscription.userId === command.requesterId;
    const isAdmin = command.requesterRole === 'admin';
    if (!isOwner && !isAdmin) throw new ForbiddenError('Cannot cancel another user\'s subscription');

    subscription.cancel();
    await this.subscriptionRepository.update(subscription);
  }
}
