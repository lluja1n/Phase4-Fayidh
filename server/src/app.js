// Builds the Express app: security, JSON parsing, API routes, the built front end, and error handling.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env, isProduction } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { loadRoutes } from './routes/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(here, '../../dist'); // the React build (npm run build in the project root)

export async function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'img-src': ["'self'", 'data:', 'blob:'],
          'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
          'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        },
      },
    }),
  );
  app.use(cors({ origin: env.clientOrigin.split(',').map((o) => o.trim()) }));
  app.use(express.json({ limit: '12mb' })); // listings can include up to 5 images (2 MB each)

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  const routes = await loadRoutes();
  for (const { basePath, router } of routes) app.use(basePath, router);

  app.use('/api', notFound);

  // In production the same server also sends the React app.
  if (isProduction && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res) => res.sendFile(path.join(distDir, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
