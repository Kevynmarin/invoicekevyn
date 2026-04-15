import { IQueryHandler } from '../../shared/ICommandHandler';
import { ISubscriptionRepository } from '../../../domain/repositories/ISubscriptionRepository';
import { Subscription } from '../../../domain/entities/Subscription';

export interface GetSubscriptionsQuery {
  userId?: string;
}

export class GetSubscriptionsHandler
  implements IQueryHandler<GetSubscriptionsQuery, Subscription[]>
{
  constructor(private readonly subscriptionRepository: ISubscriptionRepository) {}

  async execute(query: GetSubscriptionsQuery): Promise<Subscription[]> {
    if (query.userId) {
      return this.subscriptionRepository.findByUserId(query.userId);
    }
    return this.subscriptionRepository.findAll();
  }
}
