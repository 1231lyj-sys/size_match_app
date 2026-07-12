import { startBot } from './telegram.js';
import { logger } from './logger.js';

process.on('unhandledRejection', (err) => {
  logger.error(`unhandledRejection: ${err instanceof Error ? err.stack : err}`);
});

process.on('uncaughtException', (err) => {
  logger.error(`uncaughtException: ${err.stack}`);
});

startBot();
