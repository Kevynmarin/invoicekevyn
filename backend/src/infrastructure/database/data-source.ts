import 'reflect-metadata';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { UserOrmEntity } from './orm/UserOrmEntity';
import { PlanOrmEntity } from './orm/PlanOrmEntity';
import { SubscriptionOrmEntity } from './orm/SubscriptionOrmEntity';
import { InvoiceOrmEntity } from './orm/InvoiceOrmEntity';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USER ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME ?? 'invoicekevyn',
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  entities: [UserOrmEntity, PlanOrmEntity, SubscriptionOrmEntity, InvoiceOrmEntity],
  migrations: ['src/infrastructure/database/migrations/*.ts'],
});
