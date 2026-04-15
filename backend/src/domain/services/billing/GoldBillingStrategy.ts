import { Plan } from '../../entities/Plan';
import { IBillingStrategy } from './IBillingStrategy';

/**
 * Estrategia de facturación para el plan Oro.
 * Aplica 10% de descuento premium y extiende a 31 días (mes completo).
 */
export class GoldBillingStrategy implements IBillingStrategy {
  private static readonly DISCOUNT_RATE = 0.10;

  calculateAmount(plan: Plan): number {
    return parseFloat((plan.price * (1 - GoldBillingStrategy.DISCOUNT_RATE)).toFixed(2));
  }

  calculateDurationDays(_plan: Plan): number {
    return 31;
  }
}
