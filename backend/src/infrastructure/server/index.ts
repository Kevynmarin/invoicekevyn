import 'reflect-metadata';
import dotenv from 'dotenv';
dotenv.config();

import { AppDataSource } from '../database/data-source';
import { buildContainer } from './container';
import { createApp } from './app';
import { logger } from './logger';

const PORT = Number(process.env.PORT ?? 3000);

async function bootstrap() {
  try {
    await AppDataSource.initialize();
    logger.info('Database connected');

    const container = buildContainer(AppDataSource);
    const app = createApp(container);

    app.listen(PORT, () => {
      logger.info(`SaaS-Flow API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start server', { error: err });
    process.exit(1);
  }
}

bootstrap();
