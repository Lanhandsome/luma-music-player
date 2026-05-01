const PREFIX = '[LumaPlayer]';

export const logger = {
  info(message: string, context?: unknown) {
    console.info(`${PREFIX} ${message}`, context ?? '');
  },
  warn(message: string, context?: unknown) {
    console.warn(`${PREFIX} ${message}`, context ?? '');
  },
  error(message: string, context?: unknown) {
    console.error(`${PREFIX} ${message}`, context ?? '');
  },
};
