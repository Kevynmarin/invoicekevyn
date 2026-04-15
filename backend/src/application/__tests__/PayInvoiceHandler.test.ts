import { PayInvoiceHandler } from '../invoices/commands/PayInvoiceHandler';
import { Invoice } from '../../domain/entities/Invoice';
import { Subscription } from '../../domain/entities/Subscription';
import { NotFoundError, ConflictError } from '../../domain/errors/DomainError';

// ── Helpers ───────────────────────────────────────────────────────────────────

const makeInvoice = (status: 'pending' | 'paid' | 'void' = 'pending') =>
  Invoice.create({
    id: 'inv-1', userId: 'u1', subscriptionId: 'sub-1', planId: 'p1',
    amount: 29.99, status,
    issuedAt: new Date('2024-01-01T00:00:00.000Z'),
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  });

const makePendingSubscription = () =>
  Subscription.create({
    id: 'sub-1', userId: 'u1', planId: 'p1', status: 'pending',
    startDate: new Date('2024-01-01T00:00:00.000Z'),
    endDate:   new Date('2024-02-01T00:00:00.000Z'),
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  });

const mockInvoiceRepo = () => ({
  findById: jest.fn(),
  findByUserId: jest.fn(),
  findBySubscriptionId: jest.fn(),
  findAll: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
});

const mockSubRepo = () => ({
  findById: jest.fn(),
  findByUserId: jest.fn(),
  findActiveByUserId: jest.fn(),
  findAll: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('PayInvoiceHandler', () => {
  it('marks invoice as paid and activates linked subscription', async () => {
    const invoiceRepo = mockInvoiceRepo() as any;
    const subRepo = mockSubRepo() as any;

    const invoice = makeInvoice('pending');
    const subscription = makePendingSubscription();

    invoiceRepo.findById.mockResolvedValue(invoice);
    invoiceRepo.update.mockResolvedValue(undefined);
    subRepo.findById.mockResolvedValue(subscription);
    subRepo.update.mockResolvedValue(undefined);

    const handler = new PayInvoiceHandler(invoiceRepo, subRepo);
    const result = await handler.execute({ invoiceId: 'inv-1' });

    expect(result.status).toBe('paid');
    expect(result.paidAt).toBeDefined();
    expect(invoiceRepo.update).toHaveBeenCalledTimes(1);
    expect(subRepo.update).toHaveBeenCalledTimes(1);
    expect(subscription.status).toBe('active');
  });

  it('throws NotFoundError when invoice does not exist', async () => {
    const invoiceRepo = mockInvoiceRepo() as any;
    const subRepo = mockSubRepo() as any;

    invoiceRepo.findById.mockResolvedValue(null);

    const handler = new PayInvoiceHandler(invoiceRepo, subRepo);
    await expect(handler.execute({ invoiceId: 'nonexistent' })).rejects.toThrow(NotFoundError);
  });

  it('throws ConflictError when invoice is already paid', async () => {
    const invoiceRepo = mockInvoiceRepo() as any;
    const subRepo = mockSubRepo() as any;

    invoiceRepo.findById.mockResolvedValue(makeInvoice('paid'));

    const handler = new PayInvoiceHandler(invoiceRepo, subRepo);
    await expect(handler.execute({ invoiceId: 'inv-1' })).rejects.toThrow(ConflictError);
  });

  it('throws ConflictError when invoice is void', async () => {
    const invoiceRepo = mockInvoiceRepo() as any;
    const subRepo = mockSubRepo() as any;

    invoiceRepo.findById.mockResolvedValue(makeInvoice('void'));

    const handler = new PayInvoiceHandler(invoiceRepo, subRepo);
    await expect(handler.execute({ invoiceId: 'inv-1' })).rejects.toThrow(ConflictError);
  });

  it('does not update subscription if not found', async () => {
    const invoiceRepo = mockInvoiceRepo() as any;
    const subRepo = mockSubRepo() as any;

    invoiceRepo.findById.mockResolvedValue(makeInvoice('pending'));
    invoiceRepo.update.mockResolvedValue(undefined);
    subRepo.findById.mockResolvedValue(null);

    const handler = new PayInvoiceHandler(invoiceRepo, subRepo);
    const result = await handler.execute({ invoiceId: 'inv-1' });

    expect(result.status).toBe('paid');
    expect(subRepo.update).not.toHaveBeenCalled();
  });

  it('does not activate subscription if already active', async () => {
    const invoiceRepo = mockInvoiceRepo() as any;
    const subRepo = mockSubRepo() as any;

    const activeSub = Subscription.create({
      id: 'sub-1', userId: 'u1', planId: 'p1', status: 'active',
      startDate: new Date('2024-01-01T00:00:00.000Z'),
      endDate:   new Date('2024-02-01T00:00:00.000Z'),
      createdAt: new Date(), updatedAt: new Date(),
    });

    invoiceRepo.findById.mockResolvedValue(makeInvoice('pending'));
    invoiceRepo.update.mockResolvedValue(undefined);
    subRepo.findById.mockResolvedValue(activeSub);

    const handler = new PayInvoiceHandler(invoiceRepo, subRepo);
    await handler.execute({ invoiceId: 'inv-1' });

    // subscription.update should NOT be called since it's already active
    expect(subRepo.update).not.toHaveBeenCalled();
  });

  it('sets paidAt timestamp on invoice', async () => {
    const invoiceRepo = mockInvoiceRepo() as any;
    const subRepo = mockSubRepo() as any;

    const before = new Date();
    invoiceRepo.findById.mockResolvedValue(makeInvoice('pending'));
    invoiceRepo.update.mockResolvedValue(undefined);
    subRepo.findById.mockResolvedValue(null);

    const handler = new PayInvoiceHandler(invoiceRepo, subRepo);
    const result = await handler.execute({ invoiceId: 'inv-1' });
    const after = new Date();

    expect(result.paidAt!.getTime()).toBeGreaterThanOrEqual(before.getTime());
    expect(result.paidAt!.getTime()).toBeLessThanOrEqual(after.getTime());
  });
});
