import { Router } from 'express';
import { SubscriptionController } from '../controllers/SubscriptionController';
import { createAuthMiddleware } from '../middlewares/authMiddleware';
import { JwtService } from '../../../application/shared/JwtService';

export function createSubscriptionRouter(
  controller: SubscriptionController,
  jwtService: JwtService,
): Router {
  const router = Router();
  const auth = createAuthMiddleware(jwtService);

  router.get('/', auth, controller.getAll);
  router.post('/', auth, controller.create);
  router.delete('/:id', auth, controller.cancel);
  router.patch('/:id/auto-renew', auth, controller.toggleAutoRenew);

  return router;
}
