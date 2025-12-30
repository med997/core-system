/**
 * tRPC Server with Express
 */

import express from 'express';
import cors from 'cors';
import * as trpcExpress from '@trpc/server/adapters/express';
import { appRouter } from './app/trpc/routers/_app.router';
import { createContext } from './app/trpc/context';
import { renderTrpcPanel } from 'trpc-ui';

const app = express();
const port = process.env.PORT || 3000;

// CORS configuration - must be before body parser
app.use(
  cors({
    origin: ['http://localhost:4200', 'http://127.0.0.1:4200'],
    credentials: true,
  })
);

// JSON body parser - must be before tRPC middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// tRPC endpoint with error handling
app.use(
  '/api/trpc',
  trpcExpress.createExpressMiddleware({
    router: appRouter,
    createContext,
    onError: ({ error, path, input, type }) => {
      console.error(`❌ tRPC Error on '${path}':`, error);
      console.error('Error type:', type);
      console.error('Input received:', input);
      console.error('Error stack:', error.stack);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
    },
  })
);

// tRPC UI - Interactive documentation and testing
app.get('/api/trpc-ui', (req, res) => {
  const html = renderTrpcPanel(appRouter, {
    url: 'http://localhost:3000/api/trpc',
  });
  res.send(html);
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware - must be after all routes
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('❌ Server Error:', err);
  console.error('Error stack:', err.stack);
  if (!res.headersSent) {
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: err.message || 'An unexpected error occurred'
    });
  }
});

app.listen(port, () => {
  console.log(`🚀 tRPC Server is running on: http://localhost:${port}/api/trpc`);
  console.log(`📊 Health check: http://localhost:${port}/api/health`);
  console.log(`🎨 tRPC UI: http://localhost:${port}/api/trpc-ui`);
});
