# AWS SAM 本地開發和測試指南

本指南將幫助您使用 Docker 和 AWS SAM CLI 在本地測試 Fastify 專案，確保它可以在 AWS Lambda 上順利運行。

## 📋 前置需求檢查

在開始之前，請確認您已安裝：

1. **Docker Desktop** - 確保 Docker 正在運行
   ```powershell
   docker --version
   docker ps  # 應該能正常執行，不會報錯
   ```

2. **AWS SAM CLI** - 版本 1.x 或更高
   ```powershell
   sam --version
   ```

3. **Node.js** - 版本 18.x 或更高（與 template.yaml 中的 Runtime 一致）
   ```powershell
   node --version
   ```

## 🔧 配置檢查清單

已為您配置好的文件：

- ✅ `template.yaml` - SAM 模板文件（已修正 Handler 路徑）
- ✅ `tsconfig.build.json` - TypeScript 構建配置
- ✅ `.dockerignore` - Docker 構建優化
- ✅ `samconfig.toml` - SAM CLI 配置
- ✅ `package.json` - 已添加 SAM 相關腳本

## 🚀 本地測試步驟

### 步驟 1: 安裝依賴

```powershell
npm install
```

### 步驟 2: 生成 Prisma Client

```powershell
npm run p:generate
```

### 步驟 3: 構建 TypeScript 代碼

```powershell
npm run build:sam
```

這會執行：
- 生成 Prisma Client
- 編譯 TypeScript 到 `dist/` 目錄

**驗證構建結果：**
```powershell
# 確認 dist/lambda.js 存在
dir dist\lambda.js
```

### 步驟 4: 驗證 SAM 模板

```powershell
npm run sam:validate
```

或直接使用：
```powershell
sam validate
```

這會檢查 `template.yaml` 的語法是否正確。

### 步驟 5: 構建 SAM 應用

```powershell
npm run sam:build
```

或直接使用：
```powershell
sam build
```

**說明：**
- SAM 會使用 Docker 容器來構建您的應用
- 構建結果會保存在 `.aws-sam/build/` 目錄
- 第一次構建可能需要幾分鐘（下載 Docker 映像）

**如果遇到錯誤：**
- 確保 Docker Desktop 正在運行
- 檢查 `template.yaml` 中的配置是否正確

### 步驟 6: 本地啟動 API Gateway 模擬器

```powershell
npm run sam:local
```

或直接使用：
```powershell
sam local start-api
```

**說明：**
- 這會在本地啟動一個 API Gateway 模擬器
- 默認端口：`http://localhost:3000`
- 使用 `Ctrl+C` 停止服務

### 步驟 7: 測試 API 端點

在另一個終端視窗中，使用以下命令測試：

```powershell
# 測試根路徑
curl http://localhost:3000/

# 測試健康檢查
curl http://localhost:3000/api/health

# 測試其他端點（根據您的路由）
curl http://localhost:3000/api/test
curl http://localhost:3000/api/users
```

**使用 PowerShell 的 Invoke-WebRequest：**
```powershell
Invoke-WebRequest -Uri http://localhost:3000/ | Select-Object -ExpandProperty Content
Invoke-WebRequest -Uri http://localhost:3000/api/health | Select-Object -ExpandProperty Content
```

**使用瀏覽器：**
直接在瀏覽器中訪問：
- http://localhost:3000/
- http://localhost:3000/api/health

## 🧪 進階測試

### 測試單個 Lambda 函數

```powershell
sam local invoke MyFastifyApi
```

### 使用自定義事件測試

創建一個測試事件文件 `event.json`：

```json
{
  "httpMethod": "GET",
  "path": "/",
  "headers": {},
  "queryStringParameters": null,
  "body": null,
  "isBase64Encoded": false
}
```

然後執行：
```powershell
sam local invoke MyFastifyApi -e event.json
```

### 調試模式

使用調試模式啟動（需要配置 VS Code 或其他調試器）：

```powershell
sam local start-api --debug-port 5858
```

## 🔍 常見問題排查

### 問題 1: Docker 未運行

**錯誤訊息：** `Error: Docker is not running`

**解決方案：**
1. 啟動 Docker Desktop
2. 等待 Docker 完全啟動（圖標不再閃爍）
3. 重新執行命令

### 問題 2: Handler 找不到

**錯誤訊息：** `Cannot find module 'dist/lambda'`

**解決方案：**
1. 確保已執行 `npm run build:sam`
2. 檢查 `dist/lambda.js` 是否存在
3. 確認 `template.yaml` 中的 Handler 是 `dist/lambda.handler`

### 問題 3: 端口已被占用

**錯誤訊息：** `Port 3000 is already in use`

**解決方案：**
1. 更改 `samconfig.toml` 中的端口：
   ```toml
   port = 3001
   ```
2. 或使用命令行參數：
   ```powershell
   sam local start-api --port 3001
   ```

### 問題 4: Prisma Client 未生成

**錯誤訊息：** `Cannot find module '@prisma/client'`

**解決方案：**
```powershell
npm run p:generate
```

### 問題 5: 模組導入錯誤

**錯誤訊息：** `Cannot find module './app.js'`

**解決方案：**
1. 檢查 TypeScript 編譯是否成功
2. 確認 `tsconfig.build.json` 中的 `moduleResolution` 是 `"node"`
3. 重新構建：`npm run build:sam`

## 📝 開發工作流程

建議的日常開發流程：

1. **修改代碼後：**
   ```powershell
   npm run build:sam
   sam build
   sam local start-api
   ```

2. **快速測試循環：**
   - 修改代碼
   - 執行 `npm run build:sam && sam build`
   - 測試 API（SAM 會自動重新加載）

## 🎯 部署到 AWS 前的檢查清單

在部署到 AWS Lambda 之前，請確認：

- [ ] 所有本地測試通過
- [ ] `template.yaml` 配置正確
- [ ] 環境變數已設置（如果需要）
- [ ] Prisma 遷移已準備好
- [ ] 數據庫連接配置正確（如果使用）
- [ ] 所有依賴都已包含在構建中

## 📚 相關資源

- [AWS SAM CLI 文檔](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-install.html)
- [Fastify AWS Lambda 適配器](https://github.com/fastify/aws-lambda-fastify)
- [SAM Template 參考](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification.html)

## 💡 提示

1. **首次構建較慢：** SAM 需要下載 Docker 映像，請耐心等待
2. **熱重載：** SAM 本地開發支持熱重載，修改代碼後重新構建即可
3. **日誌查看：** SAM 會顯示 Lambda 函數的執行日誌，方便調試
4. **環境變數：** 可以在 `template.yaml` 中設置環境變數，或使用 `sam local start-api --env-vars env.json`

---

**祝您測試順利！** 🎉



