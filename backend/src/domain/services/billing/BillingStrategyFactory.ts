import { IBillingStrategy } from './IBillingStrategy';
import { BronzeBillingStrategy } from './BronzeBillingStrategy';
import { SilverBillingStrategy } from './SilverBillingStrategy';
import { GoldBillingStrategy } from './GoldBillingStrategy';

type PlanTier = 'bronze' | 'silver' | 'gold';

/**
 * Factory Pattern: crea la estrategia de facturación correcta según el tier del plan.
 * Centraliza la lógica de selección y facilita agregar nuevos tiers sin modificar
 * el código existente (Open/Closed Principle).
 */
export class BillingStrategyFactory {
  private static readonly strategies: Record<PlanTier, () => IBillingStrategy> = {
    bronze: () => new BronzeBillingStrategy(),
    silver: () => new SilverBillingStrategy(),
    gold:   () => new GoldBillingStrategy(),
  };

  static create(tier: string): IBillingStrategy {
    const factory = this.strategies[tier as PlanTier];
    if (!factory) {
      // Fallback a bronze si el tier no es reconocido
      return new BronzeBillingStrategy();
    }
    return factory();
  }
}
