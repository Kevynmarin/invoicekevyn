import { Router } from 'express';
import { PlanController } from '../controllers/PlanController';
import { createAuthMiddleware, requireRole } from '../middlewares/authMiddleware';
import { JwtService } from '../../../application/shared/JwtService';

export function createPlanRouter(controller: PlanController, jwtService: JwtService): Router {
  const router = Router();
  const auth = createAuthMiddleware(jwtService);

  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);
  router.post('/', auth, requireRole('admin'), controller.create);
  router.put('/:id', auth, requireRole('admin'), controller.update);
  router.delete('/:id', auth, requireRole('admin'), controller.delete);

  return router;
}
