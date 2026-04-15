import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import { AppContainer } from './container';
import { createAuthRouter } from './routes/auth.routes';
import { createPlanRouter } from './routes/plan.routes';
import { createSubscriptionRouter } from './routes/subscription.routes';
import { createInvoiceRouter } from './routes/invoice.routes';
import { createUserRouter } from './routes/user.routes';
import { errorHandler } from './middlewares/errorHandler';

export function createApp(container: AppContainer) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Health check
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  // Routes
  app.use('/api/auth', createAuthRouter(container.authController));
  app.use('/api/plans', createPlanRouter(container.planController, container.jwtService));
  app.use('/api/subscriptions', createSubscriptionRouter(container.subscriptionController, container.jwtService));
  app.use('/api/invoices', createInvoiceRouter(container.invoiceController, container.jwtService, container.subscriptionRepo));
  app.use('/api/users', createUserRouter(container.userController, container.jwtService));

  app.use(errorHandler);

  return app;
}
