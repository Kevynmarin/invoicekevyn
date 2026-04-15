import { BillingService } from '../services/BillingService';
import { BillingStrategyFactory } from '../services/billing/BillingStrategyFactory';
import { BronzeBillingStrategy } from '../services/billing/BronzeBillingStrategy';
import { SilverBillingStrategy } from '../services/billing/SilverBillingStrategy';
import { GoldBillingStrategy } from '../services/billing/GoldBillingStrategy';
import { Plan } from '../entities/Plan';

// ── Helpers ──────────────────────────────────────────────────────────────────

const makePlan = (price: number, tier: 'bronze' | 'silver' | 'gold' = 'bronze') =>
  Plan.create({
    id: '1', name: 'Test', tier, price,
    features: { maxUsers: 1, storageGB: 5, supportLevel: 'basic', apiAccess: false, customReports: false },
    isActive: true, createdAt: new Date(), updatedAt: new Date(),
  });

// ── BillingService ────────────────────────────────────────────────────────────

describe('BillingService', () => {
  const service = new BillingService();

  describe('calculateAmount', () => {
    it('returns full price for bronze plan', () => {
      expect(service.calculateAmount(makePlan(9.99, 'bronze'))).toBe(9.99);
    });

    it('applies 5% discount for silver plan', () => {
      const plan = makePlan(29.99, 'silver');
      const expected = parseFloat((29.99 * 0.95).toFixed(2));
      expect(service.calculateAmount(plan)).toBe(expected);
    });

    it('applies 10% discount for gold plan', () => {
      const plan = makePlan(79.99, 'gold');
      const expected = parseFloat((79.99 * 0.90).toFixed(2));
      expect(service.calculateAmount(plan)).toBe(expected);
    });
  });

  describe('calculateEndDate', () => {
    it('defaults to 30 days when no plan or duration provided', () => {
      const start = new Date('2024-01-01T00:00:00.000Z');
      const end = service.calculateEndDate(start);
      const diffDays = (end.getTime() - start.getTime()) / 86400000;
      expect(diffDays).toBe(30);
    });

    it('uses manual durationDays override', () => {
      const start = new Date('2024-01-01T00:00:00.000Z');
      const end = service.calculateEndDate(start, 7);
      const diffDays = (end.getTime() - start.getTime()) / 86400000;
      expect(diffDays).toBe(7);
    });

    it('uses plan strategy duration for gold (31 days)', () => {
      const start = new Date('2024-01-01T00:00:00.000Z');
      const plan = makePlan(79.99, 'gold');
      const end = service.calculateEndDate(start, undefined, plan);
      const diffDays = (end.getTime() - start.getTime()) / 86400000;
      expect(diffDays).toBe(31);
    });

    it('uses plan strategy duration for bronze (30 days)', () => {
      const start = new Date('2024-01-01T00:00:00.000Z');
      const plan = makePlan(9.99, 'bronze');
      const end = service.calculateEndDate(start, undefined, plan);
      const diffDays = (end.getTime() - start.getTime()) / 86400000;
      expect(diffDays).toBe(30);
    });

    it('does not mutate the startDate', () => {
      const start = new Date('2024-01-01T00:00:00.000Z');
      const startCopy = new Date(start);
      service.calculateEndDate(start, 30);
      expect(start.getTime()).toBe(startCopy.getTime());
    });
  });

  describe('getStrategy', () => {
    it('returns BronzeBillingStrategy for bronze', () => {
      expect(service.getStrategy('bronze')).toBeInstanceOf(BronzeBillingStrategy);
    });
    it('returns SilverBillingStrategy for silver', () => {
      expect(service.getStrategy('silver')).toBeInstanceOf(SilverBillingStrategy);
    });
    it('returns GoldBillingStrategy for gold', () => {
      expect(service.getStrategy('gold')).toBeInstanceOf(GoldBillingStrategy);
    });
  });
});

// ── BillingStrategyFactory ────────────────────────────────────────────────────

describe('BillingStrategyFactory', () => {
  it('creates BronzeBillingStrategy for bronze tier', () => {
    expect(BillingStrategyFactory.create('bronze')).toBeInstanceOf(BronzeBillingStrategy);
  });

  it('creates SilverBillingStrategy for silver tier', () => {
    expect(BillingStrategyFactory.create('silver')).toBeInstanceOf(SilverBillingStrategy);
  });

  it('creates GoldBillingStrategy for gold tier', () => {
    expect(BillingStrategyFactory.create('gold')).toBeInstanceOf(GoldBillingStrategy);
  });

  it('falls back to BronzeBillingStrategy for unknown tier', () => {
    expect(BillingStrategyFactory.create('unknown')).toBeInstanceOf(BronzeBillingStrategy);
  });
});

// ── Individual Strategies ─────────────────────────────────────────────────────

describe('BronzeBillingStrategy', () => {
  const strategy = new BronzeBillingStrategy();
  const plan = makePlan(9.99, 'bronze');

  it('returns full price with no discount', () => {
    expect(strategy.calculateAmount(plan)).toBe(9.99);
  });

  it('returns 30 days duration', () => {
    expect(strategy.calculateDurationDays(plan)).toBe(30);
  });
});

describe('SilverBillingStrategy', () => {
  const strategy = new SilverBillingStrategy();
  const plan = makePlan(29.99, 'silver');

  it('applies 5% discount', () => {
    expect(strategy.calculateAmount(plan)).toBe(parseFloat((29.99 * 0.95).toFixed(2)));
  });

  it('returns 30 days duration', () => {
    expect(strategy.calculateDurationDays(plan)).toBe(30);
  });

  it('discount does not exceed plan price', () => {
    const result = strategy.calculateAmount(plan);
    expect(result).toBeLessThan(plan.price);
  });
});

describe('GoldBillingStrategy', () => {
  const strategy = new GoldBillingStrategy();
  const plan = makePlan(79.99, 'gold');

  it('applies 10% discount', () => {
    expect(strategy.calculateAmount(plan)).toBe(parseFloat((79.99 * 0.90).toFixed(2)));
  });

  it('returns 31 days duration', () => {
    expect(strategy.calculateDurationDays(plan)).toBe(31);
  });

  it('discount is greater than silver discount for same price', () => {
    const silver = new SilverBillingStrategy();
    const samePricePlan = makePlan(79.99, 'silver');
    expect(strategy.calculateAmount(plan)).toBeLessThan(silver.calculateAmount(samePricePlan));
  });
});
