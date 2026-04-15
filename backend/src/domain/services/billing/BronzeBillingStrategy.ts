import { Plan } from '../../entities/Plan';
import { IBillingStrategy } from './IBillingStrategy';

/**
 * Estrategia de facturación para el plan Bronce.
 * Precio base sin descuentos, duración estándar de 30 días.
 */
export class BronzeBillingStrategy implements IBillingStrategy {
  calculateAmount(plan: Plan): number {
    return plan.price;
  }

  calculateDurationDays(_plan: Plan): number {
    return 30;
  }
}
