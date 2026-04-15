import { Plan } from '../../entities/Plan';
import { IBillingStrategy } from './IBillingStrategy';

/**
 * Estrategia de facturación para el plan Plata.
 * Aplica 5% de descuento por fidelidad y extiende a 30 días.
 */
export class SilverBillingStrategy implements IBillingStrategy {
  private static readonly DISCOUNT_RATE = 0.05;

  calculateAmount(plan: Plan): number {
    return parseFloat((plan.price * (1 - SilverBillingStrategy.DISCOUNT_RATE)).toFixed(2));
  }

  calculateDurationDays(_plan: Plan): number {
    return 30;
  }
}
