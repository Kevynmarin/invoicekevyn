import { Plan } from '../entities/Plan';
import { IBillingStrategy } from './billing/IBillingStrategy';
import { BillingStrategyFactory } from './billing/BillingStrategyFactory';

/**
 * Domain Service: orquesta la facturación usando el patrón Strategy.
 * Delega el cálculo de montos y duraciones a la estrategia correspondiente
 * según el tier del plan (Bronze, Silver, Gold).
 *
 * Principio OCP: para agregar un nuevo tier, solo se crea una nueva Strategy
 * y se registra en BillingStrategyFactory — sin modificar este servicio.
 */
export class BillingService {
  /**
   * Calcula el monto a facturar según la estrategia del tier del plan.
   */
  calculateAmount(plan: Plan): number {
    const strategy: IBillingStrategy = BillingStrategyFactory.create(plan.tier);
    return strategy.calculateAmount(plan);
  }

  /**
   * Calcula la fecha de fin de suscripción usando la duración definida
   * por la estrategia del tier, o un override manual si se provee.
   */
  calculateEndDate(startDate: Date, durationDays?: number, plan?: Plan): Date {
    const days = durationDays ?? (plan ? BillingStrategyFactory.create(plan.tier).calculateDurationDays(plan) : 30);
    const end = new Date(startDate);
    end.setDate(end.getDate() + days);
    return end;
  }

  /**
   * Retorna la estrategia activa para un tier dado (útil para testing/logging).
   */
  getStrategy(tier: string): IBillingStrategy {
    return BillingStrategyFactory.create(tier);
  }
}
