import { Repository } from 'typeorm';
import { ISubscriptionRepository } from '../../domain/repositories/ISubscriptionRepository';
import { Subscription, SubscriptionStatus } from '../../domain/entities/Subscription';
import { SubscriptionOrmEntity } from '../database/orm/SubscriptionOrmEntity';

export class SubscriptionRepositoryImpl implements ISubscriptionRepository {
  constructor(private readonly repo: Repository<SubscriptionOrmEntity>) {}

  private toDomain(orm: SubscriptionOrmEntity): Subscription {
    return Subscription.create({
      id: orm.id,
      userId: orm.userId,
      planId: orm.planId,
      status: orm.status as SubscriptionStatus,
      startDate: orm.startDate,
      endDate: orm.endDate,
      autoRenew: Boolean(orm.autoRenew),
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  async findById(id: string): Promise<Subscription | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? this.toDomain(orm) : null;
  }

  async findByUserId(userId: string): Promise<Subscription[]> {
    const orms = await this.repo.findBy({ userId });
    return orms.map((o) => this.toDomain(o));
  }

  async findActiveByUserId(userId: string): Promise<Subscription | null> {
    // Block if user has active OR pending subscription
    const orm = await this.repo
      .createQueryBuilder('s')
      .where('s.userId = :userId', { userId })
      .andWhere('s.status IN (:...statuses)', { statuses: ['active', 'pending'] })
      .getOne();
    return orm ? this.toDomain(orm) : null;
  }

  async findAll(): Promise<Subscription[]> {
    const orms = await this.repo.find();
    return orms.map((o) => this.toDomain(o));
  }

  async save(subscription: Subscription): Promise<void> {
    const orm = this.repo.create({
      id: subscription.id,
      userId: subscription.userId,
      planId: subscription.planId,
      status: subscription.status,
      startDate: subscription.startDate,
      endDate: subscription.endDate,
      autoRenew: subscription.autoRenew,
      createdAt: subscription.createdAt,
      updatedAt: subscription.updatedAt,
    });
    await this.repo.save(orm);
  }

  async update(subscription: Subscription): Promise<void> {
    await this.repo.update(subscription.id, {
      status: subscription.status,
      startDate: subscription.startDate,
      endDate: subscription.endDate,
      autoRenew: subscription.autoRenew,
      updatedAt: subscription.updatedAt,
    });
  }
}
