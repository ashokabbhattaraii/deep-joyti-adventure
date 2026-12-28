import 'dotenv/config';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

type HttpHandler = (req: IncomingMessage, res: ServerResponse) => unknown;

let handlerPromise: Promise<HttpHandler> | null = null;

async function createApp() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',')
        .map((o) => o.trim())
        .filter(Boolean)
    : true;
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  return app;
}

function getHandler(): Promise<HttpHandler> {
  if (!handlerPromise) {
    handlerPromise = createApp().then(async (app) => {
      await app.init();
      return app.getHttpAdapter().getInstance() as HttpHandler;
    });
  }
  return handlerPromise;
}

/** Serverless handler for Vercel (native ESM, zero direct express import). */
export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  const instance = await getHandler();
  return instance(req, res);
}

async function bootstrap() {
  const app = await createApp();
  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
}

// Only bind a listening socket outside serverless runtimes (Vercel).
if (!process.env.VERCEL) {
  void bootstrap();
}
