import { Router } from 'express';
import { InvoiceController } from '../controllers/InvoiceController';
import { createAuthMiddleware } from '../middlewares/authMiddleware';
import { JwtService } from '../../../application/shared/JwtService';
import { ISubscriptionRepository } from '../../../domain/repositories/ISubscriptionRepository';

export function createInvoiceRouter(
  controller: InvoiceController,
  jwtService: JwtService,
  _subscriptionRepo: ISubscriptionRepository,
): Router {
  const router = Router();
  const auth = createAuthMiddleware(jwtService);

  // Always accessible — user needs to see invoices to pay them and unlock subscription
  router.get('/', auth, controller.getAll);
  router.patch('/:id/pay', auth, controller.pay);

  return router;
}
