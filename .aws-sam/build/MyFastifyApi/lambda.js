// // src/lambda.ts
// import awsLambdaFastify from '@fastify/aws-lambda';
// import { buildApp } from './app.js';
// // 緩存處理器實例以避免冷啟動時重複初始化
// let cachedHandler: any;
// const createHandler = () => {
//   const app = buildApp();
//   // 在應用啟動前包裝，awsLambdaFastify 會處理 ready 狀態
//   // 注意：不要將 'application/json' 加入 binaryMimeTypes，否則 JSON 響應會被 base64 編碼
//   return awsLambdaFastify(app, {
//     binaryMimeTypes: [
//       'application/octet-stream',
//       'image/jpeg',
//       'image/png'
//     ]
//   });
// };
// export const handler = async (event: any, context: any) => {
//   // 使用緩存的處理器或創建新的
//   if (!cachedHandler) {
//     cachedHandler = createHandler();
//   }
//   // 確保 await handler 的結果，返回正確的 API Gateway 響應格式
//   return await cachedHandler(event, context);
// };
// // 可選：導出用於測試的原始應用
// export { buildApp };
//
// src/lambda.ts
import awsLambdaFastify from '@fastify/aws-lambda';
import { buildApp } from './app.js';
// 預先初始化應用和 handler（使用 top-level await 減少模組加載時間）
const app = buildApp();
const handler = awsLambdaFastify(app, {
    binaryMimeTypes: [
        'application/octet-stream',
        'image/jpeg',
        'image/png'
    ]
});
// 在模組載入時就初始化應用，而不是等到第一次請求
// 注意：await app.ready() 必須在 awsLambdaFastify 之後調用
await app.ready();
export { handler };
export { buildApp };
