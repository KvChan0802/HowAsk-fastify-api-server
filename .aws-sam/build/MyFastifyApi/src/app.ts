import Fastify from 'fastify';
import type { FastifyRequest, FastifyReply } from 'fastify';

import { testRoutes } from './routes/test.routes.js';

import { userRoutes } from '@routes/user.routes.js';

// @fastify/aws-lambda OR vercel

// 創建 Fastify 實例
export const buildApp = () => {
  const fastify = Fastify({
    logger: process.env.NODE_ENV !== 'production'
  });

  // 註冊路由
  fastify.register(userRoutes, { prefix: '/api/users' });
  fastify.register(testRoutes, { prefix: '/api/test' });

  // 基礎路由
  fastify.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    return { 
      message: '🚀 Hello from Fastify + TypeScript on Vercel!',
      timestamp: new Date().toISOString(),
      status: 'success'
    };
  });

  // 健康檢查
  fastify.get('/api/health', async (request: FastifyRequest, reply: FastifyReply) => {
    return { 
      status: 'OK', 
      service: 'fastify-ts-app',
      uptime: process.uptime()
    };
  });

    return fastify;
  };

// 導出應用工廠函數
export default buildApp;