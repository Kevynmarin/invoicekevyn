import { Subscription } from '../entities/Subscription';
import { ValidationError } from '../errors/DomainError';

// ── Helpers ───────────────────────────────────────────────────────────────────

const makeSubscription = (overrides: Partial<Parameters<typeof Subscription.create>[0]> = {}) =>
  Subscription.create({
    id: 'sub-1',
    userId: 'user-1',
    planId: 'plan-1',
    status: 'active',
    startDate: new Date('2024-01-01T00:00:00.000Z'),
    endDate:   new Date('2024-02-01T00:00:00.000Z'),
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    ...overrides,
  });

// ── Creation ──────────────────────────────────────────────────────────────────

describe('Subscription.create', () => {
  it('creates a valid subscription with correct props', () => {
    const sub = makeSubscription();
    expect(sub.id).toBe('sub-1');
    expect(sub.userId).toBe('user-1');
    expect(sub.planId).toBe('plan-1');
    expect(sub.status).toBe('active');
  });

  it('throws ValidationError when endDate <= startDate', () => {
    expect(() =>
      makeSubscription({
        startDate: new Date('2024-02-01T00:00:00.000Z'),
        endDate:   new Date('2024-01-01T00:00:00.000Z'),
      }),
    ).toThrow(ValidationError);
  });

  it('throws ValidationError when endDate equals startDate', () => {
    const same = new Date('2024-01-01T00:00:00.000Z');
    expect(() => makeSubscription({ startDate: same, endDate: same })).toThrow(ValidationError);
  });
});

// ── isActive ──────────────────────────────────────────────────────────────────

describe('Subscription.isActive', () => {
  it('returns true for active subscription with future endDate', () => {
    const future = new Date(Date.now() + 86400000 * 10);
    const sub = makeSubscription({ status: 'active', endDate: future });
    expect(sub.isActive()).toBe(true);
  });

  it('returns false for active subscription with past endDate', () => {
    const sub = makeSubscription({
      status: 'active',
      startDate: new Date('2020-01-01T00:00:00.000Z'),
      endDate:   new Date('2020-02-01T00:00:00.000Z'),
    });
    expect(sub.isActive()).toBe(false);
  });

  it('returns false for cancelled subscription', () => {
    const future = new Date(Date.now() + 86400000 * 10);
    const sub = makeSubscription({ status: 'cancelled', endDate: future });
    expect(sub.isActive()).toBe(false);
  });

  it('returns false for expired subscription', () => {
    const future = new Date(Date.now() + 86400000 * 10);
    const sub = makeSubscription({ status: 'expired', endDate: future });
    expect(sub.isActive()).toBe(false);
  });

  it('returns false for pending subscription', () => {
    const future = new Date(Date.now() + 86400000 * 10);
    const sub = makeSubscription({ status: 'pending', endDate: future });
    expect(sub.isActive()).toBe(false);
  });
});

// ── State transitions ─────────────────────────────────────────────────────────

describe('Subscription state transitions', () => {
  it('cancel() changes status to cancelled', () => {
    const sub = makeSubscription();
    sub.cancel();
    expect(sub.status).toBe('cancelled');
  });

  it('expire() changes status to expired', () => {
    const sub = makeSubscription();
    sub.expire();
    expect(sub.status).toBe('expired');
  });

  it('activate() changes status to active and recalculates dates', () => {
    const start = new Date('2024-01-01T00:00:00.000Z');
    const end   = new Date('2024-02-01T00:00:00.000Z'); // 31 days
    const sub = makeSubscription({ status: 'pending', startDate: start, endDate: end });

    const paidAt = new Date('2024-01-15T00:00:00.000Z');
    sub.activate(paidAt);

    expect(sub.status).toBe('active');
    expect(sub.startDate.getTime()).toBe(paidAt.getTime());

    // Duration preserved: 31 days from paidAt
    const expectedEnd = new Date(paidAt.getTime() + (end.getTime() - start.getTime()));
    expect(sub.endDate.getTime()).toBe(expectedEnd.getTime());
  });

  it('activate() preserves original duration in milliseconds', () => {
    const start = new Date('2024-01-01T00:00:00.000Z');
    const end   = new Date('2024-02-01T00:00:00.000Z');
    const originalDuration = end.getTime() - start.getTime();

    const sub = makeSubscription({ status: 'pending', startDate: start, endDate: end });
    const paidAt = new Date('2024-03-01T00:00:00.000Z');
    sub.activate(paidAt);

    const newDuration = sub.endDate.getTime() - sub.startDate.getTime();
    expect(newDuration).toBe(originalDuration);
  });

  it('activate() updates updatedAt to paidAt', () => {
    const sub = makeSubscription({ status: 'pending' });
    const paidAt = new Date('2024-06-01T00:00:00.000Z');
    sub.activate(paidAt);
    expect(sub.updatedAt.getTime()).toBe(paidAt.getTime());
  });
});

// ── toJSON ────────────────────────────────────────────────────────────────────

describe('Subscription.toJSON', () => {
  it('returns a plain object with all props', () => {
    const sub = makeSubscription();
    const json = sub.toJSON();
    expect(json).toHaveProperty('id', 'sub-1');
    expect(json).toHaveProperty('userId', 'user-1');
    expect(json).toHaveProperty('status', 'active');
    expect(json).toHaveProperty('startDate');
    expect(json).toHaveProperty('endDate');
  });
});
