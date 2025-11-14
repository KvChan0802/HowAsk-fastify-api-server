# SAM 本地測試故障排除指南

## 問題：連接被拒絕 (ECONNREFUSED)

如果遇到 `Error: connect ECONNREFUSED 127.0.0.1:3000`，請按照以下步驟排查：

### 1. 檢查服務是否正在運行

在執行 `sam local start-api` 的終端視窗中，您應該看到類似以下的輸出：

```
Mounting MyFastifyApi at http://127.0.0.1:3000/{proxy+} [OPTIONS GET HEAD POST PUT DELETE PATCH]
Mounting MyFastifyApi at http://127.0.0.1:3000/ [OPTIONS GET HEAD POST PUT DELETE PATCH]

You can now browse to the above endpoints to invoke your functions. You do not need to restart/reload SAM CLI while working with your functions, the file will be automatically reloaded if you update your code.

* Running on http://127.0.0.1:3000
```

**重要：** 必須等到看到 `* Running on http://127.0.0.1:3000` 這一行，服務才算完全啟動。

### 2. 檢查端口是否被占用

```powershell
# 檢查 3000 端口
netstat -ano | findstr :3000

# 如果端口被占用，可以更改端口
sam local start-api --port 3001
```

### 3. 使用詳細日誌模式

使用詳細日誌來查看錯誤訊息：

```powershell
sam local start-api --debug
```

或者使用我們提供的腳本：

```powershell
.\test-sam-manual.ps1
```

### 4. 檢查 Lambda 函數是否有錯誤

手動調用 Lambda 函數來測試：

```powershell
sam local invoke MyFastifyApi
```

### 5. 檢查編譯後的代碼

確認 `dist/lambda.js` 文件存在且正確：

```powershell
# 檢查文件是否存在
Test-Path dist\lambda.js

# 查看文件內容（前幾行）
Get-Content dist\lambda.js -Head 30
```

### 6. 檢查環境變數

如果您的應用需要環境變數（如數據庫連接），創建 `env.json`：

```json
{
  "MyFastifyApi": {
    "DATABASE_URL": "your-database-url",
    "NODE_ENV": "development"
  }
}
```

然後使用：

```powershell
sam local start-api --env-vars env.json
```

### 7. 常見錯誤和解決方案

#### 錯誤：Cannot find module
**原因：** 依賴未正確安裝或構建失敗
**解決：**
```powershell
npm install
npm run build:sam
sam build
```

#### 錯誤：Handler not found
**原因：** Handler 路徑不正確
**解決：** 檢查 `template.yaml` 中的 Handler 應該是 `dist/lambda.handler`

#### 錯誤：Database connection failed
**原因：** 數據庫連接配置問題
**解決：** 
- 檢查 `.env` 文件
- 使用 `env.json` 傳遞環境變數給 SAM

### 8. 完整測試流程

```powershell
# 1. 確保 Docker 運行
docker ps

# 2. 清理舊構建
Remove-Item -Recurse -Force .aws-sam -ErrorAction SilentlyContinue

# 3. 重新構建
npm run build:sam
sam build

# 4. 驗證模板
sam validate

# 5. 測試單個函數
sam local invoke MyFastifyApi

# 6. 啟動 API（使用詳細日誌）
sam local start-api --debug
```

### 9. 檢查 Docker 容器

SAM 使用 Docker 容器來運行 Lambda 函數。檢查容器狀態：

```powershell
docker ps
```

如果看到 `samcli/lambda` 相關的容器，表示 SAM 正在使用 Docker。

### 10. 重新啟動 Docker

如果問題持續，嘗試重啟 Docker Desktop：

1. 關閉 Docker Desktop
2. 等待幾秒
3. 重新啟動 Docker Desktop
4. 等待 Docker 完全啟動
5. 重新執行 `sam local start-api`

## 成功啟動的標誌

當 SAM 本地 API 成功啟動時，您應該看到：

1. ✅ `Mounting MyFastifyApi at http://127.0.0.1:3000/...`
2. ✅ `* Running on http://127.0.0.1:3000`
3. ✅ 沒有錯誤訊息

然後您就可以在 Postman 或瀏覽器中訪問：
- http://localhost:3000/
- http://localhost:3000/api/health

## 獲取幫助

如果問題仍然存在，請提供以下信息：

1. `sam local start-api --debug` 的完整輸出
2. `sam local invoke MyFastifyApi` 的輸出
3. `docker ps` 的輸出
4. `dist/lambda.js` 的前 30 行內容



