import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { createAuthMiddleware, requireRole } from '../middlewares/authMiddleware';
import { JwtService } from '../../../application/shared/JwtService';

export function createUserRouter(controller: UserController, jwtService: JwtService): Router {
  const router = Router();
  const auth = createAuthMiddleware(jwtService);

  router.get('/', auth, requireRole('admin'), controller.getAll);

  return router;
}
