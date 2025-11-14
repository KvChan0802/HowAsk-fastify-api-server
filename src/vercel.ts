// src/vercel.ts - 用於 Vercel
import { buildApp } from './app.js';

const app = buildApp();

export default async function handler(req: any, res: any) {
  await app.ready();
  app.server.emit('request', req, res);
}