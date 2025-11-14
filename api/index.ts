import buildApp from '../src/app.js';

// 在模組層級創建 Fastify 實例（單例模式）
let app: ReturnType<typeof buildApp> | null = null;

export default async function handler(request: any, response: any) {
  try {
    // 如果實例不存在，創建它
    if (!app) {
      app = buildApp();
    }
    
    // 等待 Fastify 準備完成
    await app.ready();
    
    // 將 Vercel 的請求轉發給 Fastify
    app.server.emit('request', request, response);
  } catch (error) {
    console.error('Handler error:', error);
    response.statusCode = 500;
    response.end(JSON.stringify({ 
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }));
  }
}