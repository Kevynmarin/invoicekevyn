import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { GetInvoicesHandler } from '../../../application/invoices/queries/GetInvoicesHandler';
import { PayInvoiceHandler } from '../../../application/invoices/commands/PayInvoiceHandler';

export class InvoiceController {
  constructor(
    private readonly getHandler: GetInvoicesHandler,
    private readonly payHandler: PayInvoiceHandler,
  ) {}

  getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.role === 'admin' ? req.query.userId as string | undefined : req.user!.id;
      const status = req.query.status as string | undefined;
      const invoices = await this.getHandler.execute({ userId, status });
      res.json(invoices.map((i) => i.toJSON()));
    } catch (err) { next(err); }
  };

  pay = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const invoice = await this.payHandler.execute({ invoiceId: req.params.id });
      res.json(invoice.toJSON());
    } catch (err) { next(err); }
  };
}
