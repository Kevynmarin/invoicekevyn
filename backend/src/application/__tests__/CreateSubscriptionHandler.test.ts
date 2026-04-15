import { CreateSubscriptionHandler } from '../subscriptions/commands/CreateSubscriptionHandler';
import { BillingService } from '../../domain/services/BillingService';
import { User } from '../../domain/entities/User';
import { Plan } from '../../domain/entities/Plan';
import { ConflictError, NotFoundError } from '../../domain/errors/DomainError';

const makeUser = () =>
  User.create({ id: 'u1', name: 'Kevin', email: 'k@k.com', passwordHash: 'h', role: 'client', createdAt: new Date(), updatedAt: new Date() });

const makePlan = () =>
  Plan.create({ id: 'p1', name: 'Bronce', tier: 'bronze', price: 9.99, features: { maxUsers: 1, storageGB: 5, supportLevel: 'basic', apiAccess: false, customReports: false }, isActive: true, createdAt: new Date(), updatedAt: new Date() });

const mockRepo = () => ({
  findById: jest.fn(),
  findByUserId: jest.fn(),
  findActiveByUserId: jest.fn(),
  findAll: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
});

describe('CreateSubscriptionHandler', () => {
  it('creates subscription and invoice', async () => {
    const subRepo = mockRepo() as any;
    const invoiceRepo = mockRepo() as any;
    const planRepo = mockRepo() as any;
    const userRepo = mockRepo() as any;

    userRepo.findById.mockResolvedValue(makeUser());
    planRepo.findById.mockResolvedValue(makePlan());
    subRepo.findActiveByUserId.mockResolvedValue(null);
    subRepo.save.mockResolvedValue();
    invoiceRepo.save.mockResolvedValue();

    const handler = new CreateSubscriptionHandler(subRepo, invoiceRepo, planRepo, userRepo, new BillingService());
    const result = await handler.execute({ userId: 'u1', planId: 'p1' });

    expect(result.subscription.userId).toBe('u1');
    expect(result.invoice.amount).toBe(9.99);
    expect(result.invoice.status).toBe('pending');
  });

  it('throws ConflictError if user already has active subscription', async () => {
    const subRepo = mockRepo() as any;
    const invoiceRepo = mockRepo() as any;
    const planRepo = mockRepo() as any;
    const userRepo = mockRepo() as any;

    userRepo.findById.mockResolvedValue(makeUser());
    planRepo.findById.mockResolvedValue(makePlan());
    subRepo.findActiveByUserId.mockResolvedValue({ id: 'existing' });

    const handler = new CreateSubscriptionHandler(subRepo, invoiceRepo, planRepo, userRepo, new BillingService());
    await expect(handler.execute({ userId: 'u1', planId: 'p1' })).rejects.toThrow(ConflictError);
  });

  it('throws NotFoundError if user does not exist', async () => {
    const subRepo = mockRepo() as any;
    const invoiceRepo = mockRepo() as any;
    const planRepo = mockRepo() as any;
    const userRepo = mockRepo() as any;

    userRepo.findById.mockResolvedValue(null);

    const handler = new CreateSubscriptionHandler(subRepo, invoiceRepo, planRepo, userRepo, new BillingService());
    await expect(handler.execute({ userId: 'u1', planId: 'p1' })).rejects.toThrow(NotFoundError);
  });
});
