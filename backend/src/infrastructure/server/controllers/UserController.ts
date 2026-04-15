import { Request, Response, NextFunction } from 'express';
import { GetUsersHandler } from '../../../application/users/queries/GetUsersHandler';

export class UserController {
  constructor(private readonly getUsersHandler: GetUsersHandler) {}

  getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = await this.getUsersHandler.execute({});
      res.json(users.map((u) => u.toJSON()));
    } catch (err) { next(err); }
  };
}
