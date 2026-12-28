import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { type Request, type Response } from 'express';
import { AppModule, ObserveInstrument } from './app.module';

const server = express();
let readyPromise: Promise<void> | null = null;

async function createNestApp() {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server), {
    instrument: ObserveInstrument,
  });

  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : true;
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  await app.init();
  return app;
}

function ensureReady(): Promise<void> {
  if (!readyPromise) {
    readyPromise = createNestApp().then(() => undefined);
  }
  return readyPromise;
}

/** Serverless handler for Vercel (@vercel/node / NestJS zero-config runtime). */
export default async function handler(req: Request, res: Response) {
  await ensureReady();
  return server(req, res);
}

async function bootstrap() {
  await ensureReady();
  const port = Number(process.env.PORT ?? 4000);
  server.listen(port);
}

// Only bind a listening socket outside serverless runtimes (Vercel).
if (!process.env.VERCEL) {
  void bootstrap();
}
