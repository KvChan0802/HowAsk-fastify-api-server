# HowAsk-fastify-api-server

# Fastify Project Folder架構

1. api/index.ts 為入口點
2. app.ts 分配到已註冊的 api router
3. src/routes: 使用service(helper)去處理請求
4. src/service: 使用repository去完成單個業務邏輯
5. src/repository: 使用prisma去存取DB資料
6. 


# Prisma (初始化)

1.生成 Prisma Client
npm run prisma:generate
(或) npx prisma generate

2. 推送資料庫結構
npm run prisma:push
(或) npx prisma db push

3. 建立 Migration
首次 -> npx prisma migrate reset
npm run prisma:migrate
(或) npx prisma migrate dev --name init


# Prisma (開發過程中)

 - 修改表、欄位等
  A. 使用 Migration (推薦，適合團隊協作)
    npx prisma migrate dev --name '描述你的變更'
  B. 使用 db push (快速原型開發, 不建立 migration 檔案)
    npx prisma db push
    npx prisma generate

 - 查看資料庫狀態 (查看 migration 狀態)
  npx prisma migrate status

 - 重置資料庫 (重置資料庫並執行所有 migrations)
  npx prisma migrate reset

 - 查看 Prisma Studio（視覺化資料庫）
  npx prisma studio

 - 格式化 schema 檔案 (自動格式化 schema.prisma)
  npx prisma format

 - 驗證 schema (檢查 schema 是否有錯誤)
  npx prisma validate




-----------------------------------------------------------

# Debug

Q: import { User } from '@prisma/client' 報錯找不到Module
A: tsconfig.json 設置 "moduleResolution": "bundler",

R: 所有import的.js都是為了解決vercel的import path問題


# AWS SAM (Lambda) & docker 相關文件

SAM_LOCAL_TESTING.md
SAM_TROUBLESHOOTING.md
samconfig.toml
template.yaml
test-sam-local.ps1
tsconfig.build.json
lambda.ts

PowerShell: 
cd fastify-vercel-app
npm run sam:build
.\test-sam-local.ps1

(?) sam local start-api



