import { DataSource } from 'typeorm';
import { JwtService } from '../../application/shared/JwtService';
import { BillingService } from '../../domain/services/BillingService';

// ORM Entities
import { UserOrmEntity } from '../database/orm/UserOrmEntity';
import { PlanOrmEntity } from '../database/orm/PlanOrmEntity';
import { SubscriptionOrmEntity } from '../database/orm/SubscriptionOrmEntity';
import { InvoiceOrmEntity } from '../database/orm/InvoiceOrmEntity';

// Repositories
import { UserRepositoryImpl } from '../repositories/UserRepositoryImpl';
import { PlanRepositoryImpl } from '../repositories/PlanRepositoryImpl';
import { SubscriptionRepositoryImpl } from '../repositories/SubscriptionRepositoryImpl';
import { InvoiceRepositoryImpl } from '../repositories/InvoiceRepositoryImpl';

// Handlers
import { RegisterUserHandler } from '../../application/auth/commands/RegisterUserHandler';
import { LoginHandler } from '../../application/auth/commands/LoginHandler';
import { GetPlansHandler } from '../../application/plans/queries/GetPlansHandler';
import { GetPlanByIdHandler } from '../../application/plans/queries/GetPlanByIdHandler';
import { CreatePlanHandler } from '../../application/plans/commands/CreatePlanHandler';
import { UpdatePlanHandler } from '../../application/plans/commands/UpdatePlanHandler';
import { DeletePlanHandler } from '../../application/plans/commands/DeletePlanHandler';
import { CreateSubscriptionHandler } from '../../application/subscriptions/commands/CreateSubscriptionHandler';
import { CancelSubscriptionHandler } from '../../application/subscriptions/commands/CancelSubscriptionHandler';
import { ToggleAutoRenewHandler } from '../../application/subscriptions/commands/ToggleAutoRenewHandler';
import { GetSubscriptionsHandler } from '../../application/subscriptions/queries/GetSubscriptionsHandler';
import { GetInvoicesHandler } from '../../application/invoices/queries/GetInvoicesHandler';
import { PayInvoiceHandler } from '../../application/invoices/commands/PayInvoiceHandler';
import { GetUsersHandler } from '../../application/users/queries/GetUsersHandler';

import { ISubscriptionRepository } from '../../domain/repositories/ISubscriptionRepository';

// Controllers
import { AuthController } from './controllers/AuthController';
import { PlanController } from './controllers/PlanController';
import { SubscriptionController } from './controllers/SubscriptionController';
import { InvoiceController } from './controllers/InvoiceController';
import { UserController } from './controllers/UserController';

export interface AppContainer {
  jwtService: JwtService;
  subscriptionRepo: ISubscriptionRepository;
  authController: AuthController;
  planController: PlanController;
  subscriptionController: SubscriptionController;
  invoiceController: InvoiceController;
  userController: UserController;
}

export function buildContainer(dataSource: DataSource): AppContainer {
  const jwtService = new JwtService(
    process.env.JWT_SECRET ?? 'default_secret',
    process.env.JWT_EXPIRES_IN ?? '7d',
  );
  const billingService = new BillingService();

  // Repos
  const userRepo = new UserRepositoryImpl(dataSource.getRepository(UserOrmEntity));
  const planRepo = new PlanRepositoryImpl(dataSource.getRepository(PlanOrmEntity));
  const subRepo = new SubscriptionRepositoryImpl(dataSource.getRepository(SubscriptionOrmEntity));
  const invoiceRepo = new InvoiceRepositoryImpl(dataSource.getRepository(InvoiceOrmEntity));

  // Auth
  const registerHandler = new RegisterUserHandler(userRepo, jwtService);
  const loginHandler = new LoginHandler(userRepo, jwtService);
  const authController = new AuthController(registerHandler, loginHandler);

  // Plans
  const planController = new PlanController(
    new GetPlansHandler(planRepo),
    new GetPlanByIdHandler(planRepo),
    new CreatePlanHandler(planRepo),
    new UpdatePlanHandler(planRepo),
    new DeletePlanHandler(planRepo),
  );

  // Subscriptions
  const subscriptionController = new SubscriptionController(
    new CreateSubscriptionHandler(subRepo, invoiceRepo, planRepo, userRepo, billingService),
    new CancelSubscriptionHandler(subRepo),
    new GetSubscriptionsHandler(subRepo),
    new ToggleAutoRenewHandler(subRepo),
  );

  // Invoices
  const invoiceController = new InvoiceController(
    new GetInvoicesHandler(invoiceRepo),
    new PayInvoiceHandler(invoiceRepo, subRepo),
  );

  // Users
  const userController = new UserController(new GetUsersHandler(userRepo));

  return {
    jwtService,
    subscriptionRepo: subRepo,
    authController,
    planController,
    subscriptionController,
    invoiceController,
    userController,
  };
}
