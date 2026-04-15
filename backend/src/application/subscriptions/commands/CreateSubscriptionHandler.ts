import { v4 as uuidv4 } from 'uuid';
import { ICommandHandler } from '../../shared/ICommandHandler';
import { ISubscriptionRepository } from '../../../domain/repositories/ISubscriptionRepository';
import { IInvoiceRepository } from '../../../domain/repositories/IInvoiceRepository';
import { IPlanRepository } from '../../../domain/repositories/IPlanRepository';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { Subscription } from '../../../domain/entities/Subscription';
import { Invoice } from '../../../domain/entities/Invoice';
import { BillingService } from '../../../domain/services/BillingService';
import { NotFoundError, ConflictError } from '../../../domain/errors/DomainError';

export interface CreateSubscriptionCommand {
  userId: string;
  planId: string;
  durationDays?: number;
  autoRenew?: boolean;
}

export interface CreateSubscriptionResult {
  subscription: Subscription;
  invoice: Invoice;
}

export class CreateSubscriptionHandler
  implements ICommandHandler<CreateSubscriptionCommand, CreateSubscriptionResult>
{
  constructor(
    private readonly subscriptionRepository: ISubscriptionRepository,
    private readonly invoiceRepository: IInvoiceRepository,
    private readonly planRepository: IPlanRepository,
    private readonly userRepository: IUserRepository,
    private readonly billingService: BillingService,
  ) {}

  async execute(command: CreateSubscriptionCommand): Promise<CreateSubscriptionResult> {
    const user = await this.userRepository.findById(command.userId);
    if (!user) throw new NotFoundError('User', command.userId);

    const plan = await this.planRepository.findById(command.planId);
    if (!plan) throw new NotFoundError('Plan', command.planId);
    if (!plan.isActive) throw new ConflictError('Plan is not active');

    const existing = await this.subscriptionRepository.findActiveByUserId(command.userId);
    if (existing) throw new ConflictError('User already has an active subscription');

    const now = new Date();
    const endDate = this.billingService.calculateEndDate(now, command.durationDays, plan);
    const amount = this.billingService.calculateAmount(plan);

    const subscription = Subscription.create({
      id: uuidv4(),
      userId: command.userId,
      planId: command.planId,
      status: 'pending',
      startDate: now,
      endDate,
      autoRenew: command.autoRenew ?? false,
      createdAt: now,
      updatedAt: now,
    });

    const invoice = Invoice.create({
      id: uuidv4(),
      userId: command.userId,
      subscriptionId: subscription.id,
      planId: command.planId,
      amount,
      status: 'pending',
      issuedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    await this.subscriptionRepository.save(subscription);
    await this.invoiceRepository.save(invoice);

    return { subscription, invoice };
  }
}
