import { Router } from 'express';
import { body } from 'express-validator';
import { AuthController } from '../controllers/AuthController';
import { validateRequest } from '../middlewares/validateRequest';

export function createAuthRouter(controller: AuthController): Router {
  const router = Router();

  router.post(
    '/register',
    [
      body('name').notEmpty().withMessage('Name is required'),
      body('email').isEmail().withMessage('Valid email required'),
      body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
    ],
    validateRequest,
    controller.register,
  );

  router.post(
    '/login',
    [
      body('email').isEmail(),
      body('password').notEmpty(),
    ],
    validateRequest,
    controller.login,
  );

  return router;
}
