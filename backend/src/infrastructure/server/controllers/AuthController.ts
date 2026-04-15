import { Request, Response, NextFunction } from 'express';
import { RegisterUserHandler } from '../../../application/auth/commands/RegisterUserHandler';
import { LoginHandler } from '../../../application/auth/commands/LoginHandler';

export class AuthController {
  constructor(
    private readonly registerHandler: RegisterUserHandler,
    private readonly loginHandler: LoginHandler,
  ) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.registerHandler.execute(req.body);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.loginHandler.execute(req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };
}
