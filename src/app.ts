import Fastify from 'fastify';
import type { FastifyRequest, FastifyReply } from 'fastify';

import { testRoutes } from '@routes/test.routes.js';
import { schemaTest } from '@routes/schemaTest.routes.js';

import { userRoutes } from '@routes/user.routes.js';

// @fastify/aws-lambda OR vercel

// 創建 Fastify 實例
export const buildApp = () => {
  const fastify = Fastify({
    logger: process.env.NODE_ENV !== 'production'
  });

  // 自定義驗schema證錯誤響應
  // fastify.setSchemaErrorFormatter((errors, dataVar) => {
  //   return new Error(JSON.stringify({
  //     ErrorCode: "99",
  //     ErrorMsg: "Schema validation failed",
  //   }));
  // });

  // 全局錯誤處理器
  fastify.setErrorHandler(function (error, request, reply) {
    if (error.validation) {
      reply.status(202).send({
        ErrorCode: "99",
        ErrorMsg: "parameters error"
      });
      return;
    }
    
    // 記錄其他錯誤但不暴露給客戶端
    request.log.error(error);
    reply.status(202).send({
      ErrorCode: "500", 
      ErrorMsg: "Server error"
    });
  });

  // 註冊路由
  fastify.register(userRoutes, { prefix: '/api/users' });
  fastify.register(testRoutes, { prefix: '/api/test' });
  fastify.register(schemaTest, { prefix: '/api/schemaTest' });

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