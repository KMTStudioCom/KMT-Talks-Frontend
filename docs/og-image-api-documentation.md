# OG 圖片生成 API 說明文件

## 概述

這個 API 用於生成 Open Graph (OG) 社群分享圖片。它使用加密驗證機制確保只有經過授權的請求才能生成圖片，避免惡意使用者濫用系統資源。

## API 端點

```
GET /og
```

## 請求參數

| 參數名  | 類型   | 必填 | 說明                               |
| ------- | ------ | ---- | ---------------------------------- |
| `data`  | string | ✓    | URL 編碼的 JSON 字串，包含課程資料 |
| `token` | string | ✓    | HMAC-SHA256 生成的驗證 token       |

## 資料格式

### CourseData 介面

```typescript
interface CourseData {
  title: string; // 課程標題（主要顯示文字）
  subtitle: string; // 副標題（通常是講師名稱）
  description: string; // 課程描述
}
```

### 範例資料

```json
{
  "title": "React 進階開發課程",
  "subtitle": "王小明、李大華",
  "description": "深入學習 React 進階概念，包含 Hooks、Context、性能優化等主題"
}
```

## 加密驗證機制

### 1. Token 生成步驟

1. 將 `CourseData` 轉換為 JSON 字串
2. 使用 `encodeURIComponent()` 進行 URL 編碼
3. 使用 HMAC-SHA256 算法對編碼後的字串進行簽名
4. 將簽名結果轉換為十六進制字串

### 2. 加密金鑰

- 環境變數：`OG_SECRET_KEY`
- 預設值：`default_og_secret`（僅用於開發環境）
- **重要：正式環境必須設定強密碼**

### 3. 算法實作（Node.js）

```javascript
const crypto = require("crypto");

// 將 ArrayBuffer 轉換為十六進制字串
function toHex(arrayBuffer) {
  return Array.prototype.map
    .call(new Uint8Array(arrayBuffer), (n) => n.toString(16).padStart(2, "0"))
    .join("");
}

async function generateOgToken(
  courseData,
  secretKey = process.env.OG_SECRET_KEY,
) {
  // 1. 序列化並編碼資料
  const dataString = encodeURIComponent(JSON.stringify(courseData));

  // 2. 匯入加密金鑰
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secretKey),
    { name: "HMAC", hash: { name: "SHA-256" } },
    false,
    ["sign"],
  );

  // 3. 生成簽名
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(decodeURIComponent(dataString)),
  );

  // 4. 轉換為十六進制
  const token = toHex(signature);

  return { dataString, token };
}
```

## 使用範例

### 1. 基本使用

```javascript
// 後端生成 OG URL
async function generateOgUrl(courseData) {
  const { dataString, token } = await generateOgToken(courseData);
  return `https://your-domain.com/og?data=${dataString}&token=${token}`;
}

// 使用範例
const courseData = {
  title: "Vue.js 完整指南",
  subtitle: "張三、李四",
  description: "從零開始學習 Vue.js，建立現代化的前端應用程式",
};

const ogUrl = await generateOgUrl(courseData);
console.log(ogUrl);
```

### 2. Express.js 整合

```javascript
const express = require("express");
const app = express();

// 生成課程 OG 圖片 URL 的端點
app.get("/api/course/:id/og-image", async (req, res) => {
  try {
    // 從資料庫取得課程資料
    const course = await getCourseById(req.params.id);

    // 轉換為 OG 資料格式
    const courseData = {
      title: course.name,
      subtitle: course.instructors.map((i) => i.name).join("、"),
      description: course.description,
    };

    // 生成 OG URL
    const ogUrl = await generateOgUrl(courseData);

    res.json({ ogImageUrl: ogUrl });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate OG image URL" });
  }
});
```

### 3. Python 實作

```python
import hmac
import hashlib
import json
from urllib.parse import quote
import os

def generate_og_token(course_data, secret_key=None):
    if secret_key is None:
        secret_key = os.getenv('OG_SECRET_KEY', 'default_og_secret')

    # 序列化並編碼資料
    data_string = quote(json.dumps(course_data, ensure_ascii=False))

    # 生成 HMAC-SHA256 簽名
    decoded_data = json.dumps(course_data, ensure_ascii=False)
    signature = hmac.new(
        secret_key.encode('utf-8'),
        decoded_data.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()

    return data_string, signature

# 使用範例
course_data = {
    "title": "Python 機器學習",
    "subtitle": "陳博士",
    "description": "使用 Python 進行機器學習和數據分析"
}

data_string, token = generate_og_token(course_data)
og_url = f"https://your-domain.com/og?data={data_string}&token={token}"
```

## 回應格式

### 成功回應

- **狀態碼：** 200
- **Content-Type：** `image/png`
- **尺寸：** 1200x630 像素
- **快取標頭：** 設定長期快取

### 錯誤回應

| 狀態碼 | 說明           | 回應內容                                                              |
| ------ | -------------- | --------------------------------------------------------------------- |
| 400    | 缺少必要參數   | `Missing data or token parameter.`                                    |
| 400    | 資料格式錯誤   | `Invalid data format. Required fields: title, subtitle, description.` |
| 401    | Token 驗證失敗 | `Invalid token.`                                                      |
| 500    | 伺服器內部錯誤 | `Failed to generate OG image.`                                        |

## 安全性考量

### 1. Token 驗證

- 每個請求都必須提供有效的 token
- Token 使用 HMAC-SHA256 算法生成，確保資料完整性
- 無效的 token 會被拒絕

### 2. 加密金鑰管理

- 正式環境必須使用強密碼作為 `OG_SECRET_KEY`
- 定期更換加密金鑰
- 不要在代碼中硬編碼金鑰

### 3. 速率限制（建議）

- 在 API Gateway 或 CDN 層級設定速率限制
- 防止惡意使用者大量請求

## 效能優化

### 1. CDN 快取

- 圖片設定長期快取標頭（1年）
- 透過 CDN 分發，減少伺服器負載

### 2. 字體預載

- 系統已預載中文字體，確保文字正確顯示

### 3. Edge Runtime

- 使用 Vercel Edge Runtime，全球低延遲

## 測試工具

提供的測試檔案 `test-og-token.js` 可用於：

1. 驗證 token 生成邏輯
2. 生成測試 URL
3. 確認 API 正常運作

```bash
# 執行測試
node test-og-token.js
```

## 常見問題

### Q: 如何處理特殊字符？

A: 使用 `encodeURIComponent()` 進行編碼，API 會自動解碼。

### Q: 圖片尺寸可以自訂嗎？

A: 目前固定為 1200x630，符合社群平台標準。

### Q: 如何確保字體正確顯示？

A: 系統已預載 Noto Sans TC 字體，支援繁體中文。

### Q: Token 有效期限嗎？

A: Token 沒有時間限制，但建議定期更換加密金鑰。
