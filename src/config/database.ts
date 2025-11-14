// src/config/database.ts
import { PrismaClient } from '@prisma/client';

// 防止在開發環境中建立多個 Prisma Client 實例
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

// 在開發環境中重用實例，生產環境建立新實例
export const prisma = globalThis.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['query', 'error', 'warn'] 
    : ['error'],
});

// 在開發環境中將實例存到 globalThis，避免熱重載時建立多個實例
if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma;
}

// 優雅關閉
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});