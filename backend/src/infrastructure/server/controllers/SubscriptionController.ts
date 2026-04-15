import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { CreateSubscriptionHandler } from '../../../application/subscriptions/commands/CreateSubscriptionHandler';
import { CancelSubscriptionHandler } from '../../../application/subscriptions/commands/CancelSubscriptionHandler';
import { GetSubscriptionsHandler } from '../../../application/subscriptions/queries/GetSubscriptionsHandler';
import { ToggleAutoRenewHandler } from '../../../application/subscriptions/commands/ToggleAutoRenewHandler';

export class SubscriptionController {
  constructor(
    private readonly createHandler: CreateSubscriptionHandler,
    private readonly cancelHandler: CancelSubscriptionHandler,
    private readonly getHandler: GetSubscriptionsHandler,
    private readonly toggleAutoRenewHandler: ToggleAutoRenewHandler,
  ) {}

  getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Clients only see their own subscriptions
      const userId = req.user!.role === 'admin' ? req.query.userId as string | undefined : req.user!.id;
      const subs = await this.getHandler.execute({ userId });
      res.json(subs.map((s) => s.toJSON()));
    } catch (err) { next(err); }
  };

  create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.role === 'admin' && req.body.userId
        ? req.body.userId
        : req.user!.id;
      const result = await this.createHandler.execute({ ...req.body, userId });
      res.status(201).json({
        subscription: result.subscription.toJSON(),
        invoice: result.invoice.toJSON(),
      });
    } catch (err) { next(err); }
  };

  cancel = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.cancelHandler.execute({
        subscriptionId: req.params.id,
        requesterId: req.user!.id,
        requesterRole: req.user!.role,
      });
      res.status(204).send();
    } catch (err) { next(err); }
  };

  toggleAutoRenew = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const sub = await this.toggleAutoRenewHandler.execute({
        subscriptionId: req.params.id,
        requesterId: req.user!.id,
        requesterRole: req.user!.role,
        autoRenew: Boolean(req.body.autoRenew),
      });
      res.json(sub.toJSON());
    } catch (err) { next(err); }
  };
}
