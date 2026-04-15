import { Plan } from '../../entities/Plan';

/**
 * Strategy Pattern: define el contrato para calcular montos de facturación.
 * Cada tier puede tener su propia lógica (descuentos, impuestos, etc.)
 */
export interface IBillingStrategy {
  /** Calcula el monto final a cobrar para un plan */
  calculateAmount(plan: Plan): number;
  /** Calcula la duración en días de la suscripción */
  calculateDurationDays(plan: Plan): number;
}
