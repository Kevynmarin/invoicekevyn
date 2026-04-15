import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';
import { ISubscriptionRepository } from '../../../domain/repositories/ISubscriptionRepository';
import { ForbiddenError } from '../../../domain/errors/DomainError';

/**
 * Middleware that blocks client users without an ACTIVE subscription.
 * - Admins always pass through.
 * - Users with pending subscriptions are blocked with a clear message.
 * Apply only to truly premium endpoints (not invoices/subscriptions themselves).
 */
export function requireActiveSubscription(subscriptionRepo: ISubscriptionRepository) {
  return async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.user!;
      if (user.role === 'admin') return next();

      const active = await subscriptionRepo.findActiveByUserId(user.id);

      if (!active || active.status !== 'active') {
        return next(new ForbiddenError(
          'Se requiere una suscripción activa para acceder a esta funcionalidad. ' +
          'Por favor paga tu factura pendiente para activar tu plan.'
        ));
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
