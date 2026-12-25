import { app } from './app.js';
import { env } from './config/env.js';
import { closeDatabase, connectDatabase } from './config/database.js';

try {
  await connectDatabase(env.MONGODB_URI);
} catch (error) {
  console.error('MongoDB startup failed', { name: error?.name ?? 'Error', code: error?.code });
  process.exit(1);
}
const server = app.listen(env.PORT, () => {
  console.info(`API listening on port ${env.PORT}`);
});

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`Received ${signal}, shutting down`);
  const forceExit = setTimeout(() => process.exit(1), 10_000).unref();
  server.close(async (error) => {
    clearTimeout(forceExit);
    try {
      await closeDatabase();
    } catch (closeError) {
      console.error('Database shutdown failed', { name: closeError?.name });
      process.exitCode = 1;
    }
    if (error) {
      console.error('HTTP shutdown failed', { name: error.name });
      process.exitCode = 1;
    }
  });
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));
