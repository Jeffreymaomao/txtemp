# Product Specification Document

## Template Widget

版本：v1.0

---

# 1. 產品概述

Template Widget 是一個超輕量級文字模板工具。

使用者可建立一段包含特殊 Placeholder 的文字模板：

```txt
您好 {{text}}！

您的預約時間為 {{time}}

預計人數 {{num}}
```

系統將產生一個可分享、可嵌入的網址：

```txt
https://template.changmao.app/#t=...
```

當使用者開啟該網址時：

```txt
您好 [Jeff]

您的預約時間為 [2026-05-30 19:00]

預計人數 [4]
```

Placeholder 可直接在文字中點擊編輯。

最終使用者可直接複製產生後的文字內容。

---

# 2. 產品目標

提供：

* 快速建立文字模板
* 快速分享模板
* 零登入
* 零資料庫
* 零後端
* 可嵌入 Notion
* 可嵌入 iframe

適合作為：

* 訊息產生器
* 報名表產生器
* 通知模板
* 客服回覆模板
* 活動通知模板

---

# 3. 系統架構

## 技術架構

```txt
Frontend Only

Browser
  ↓
Static Website
  ↓
URL Hash Storage
```

無：

```txt
Database
Backend
Authentication
API
```

---

# 4. 路由規劃

## 首頁

```txt
/
```

用途：

```txt
讀取模板
渲染編輯器
複製結果
```

---

## 生成器

```txt
/generate
```

用途：

```txt
編輯模板
產生網址
複製網址
```

---

# 5. Placeholder 規格

目前僅支援三種：

---

## 文字

```txt
{{text}}
```

呈現：

```txt
[點擊輸入文字]
```

輸入型態：

```html
<input type="text">
```

---

## 時間

```txt
{{time}}
```

呈現：

```txt
[選擇時間]
```

輸入型態：

```html
<input type="datetime-local">
```

---

## 數字

```txt
{{num}}
```

呈現：

```txt
[輸入數字]
```

輸入型態：

```html
<input type="number">
```

---

# 6. Template 格式

範例：

```txt
您好 {{text}}！

預約時間：
{{time}}

預計人數：
{{num}}
```

---

允許：

```txt
多個 {{text}}

多個 {{time}}

多個 {{num}}
```

例如：

```txt
姓名：
{{text}}

電話：
{{text}}

開始：
{{time}}

結束：
{{time}}
```

---

# 7. URL 格式

使用 URL Hash。

原因：

```txt
不需 Server
不會送到後端
適合靜態網站
```

格式：

```txt
https://template.changmao.app/#t=...
```

---

# 8. Template Encoding

生成器將：

```txt
Template
↓
encodeURIComponent
↓
URL
```

例如：

```txt
您好 {{text}}
```

變成：

```txt
%E6%82%A8%E5%A5%BD%20%7B%7Btext%7D%7D
```

---

網址：

```txt
https://template.changmao.app/#t=%E6...
```

---

# 9. Generate 頁面

## 編輯區

```txt
Textarea
```

---

## 插入按鈕

```txt
[文字]
[時間]
[數字]
```

點擊後插入：

```txt
{{text}}
{{time}}
{{num}}
```

---

## 即時預覽

顯示：

```txt
您好 [文字]

預約時間 [時間]
```

---

## 產生網址

按鈕：

```txt
Generate URL
```

---

## 複製網址

按鈕：

```txt
Copy URL
```

---

# 10. Widget 頁面

載入流程：

```txt
讀取 URL
↓
Decode
↓
Parse Placeholder
↓
Render
```

---

# 11. Placeholder Render

範例：

```txt
您好 {{text}}
```

Render：

```html
您好
<span class="token text">
點擊輸入
</span>
```

---

# 12. Inline Editing

使用者點擊：

```txt
點擊輸入
```

轉換：

```html
<input>
```

---

完成輸入：

```txt
Enter
Blur
```

轉回：

```html
<span>
Jeff
</span>
```

---

# 13. 複製結果

按鈕：

```txt
Copy Result
```

---

範例：

模板：

```txt
您好 {{text}}

時間 {{time}}
```

輸入：

```txt
Jeff
2026/05/30 18:00
```

結果：

```txt
您好 Jeff

時間 2026/05/30 18:00
```

直接複製到剪貼簿。

---

# 14. 樣式設計

風格：

```txt
Minimal
Notion-like
Apple-like
```

---

字體：

```txt
Inter
Noto Sans TC
```

---

主色：

```txt
#000000
#666666
#f5f5f5
```

---

Token：

```txt
圓角
淺灰背景
inline display
```

例如：

```txt
您好 [Jeff]
```

---

# 15. Notion Embed

支援：

```txt
/embed
iframe
```

例如：

```html
<iframe
src="https://template.changmao.app/#t=..."
>
</iframe>
```

---

# 16. v2 功能（未來）

## 額外類型

```txt
{{email}}
{{url}}
{{phone}}
{{date}}
```

---

## Markdown

支援：

```txt
# 標題

- 項目
```

---

## QRCode

產生：

```txt
Template URL QRCode
```

---

## Short URL

目前：

```txt
#t=encoded
```

未來：

```txt
#id=abc123
```

搭配資料庫保存。

---

# 17. 非目標（v1 不做）

```txt
登入系統
帳號管理
資料庫
模板收藏
多人同步
AI 生成功能
權限管理
後端 API
```

---

# MVP 核心流程

```txt
建立模板
    ↓
產生網址
    ↓
分享網址
    ↓
打開網址
    ↓
直接點擊 Placeholder
    ↓
輸入內容
    ↓
複製結果文字
```

整個系統應維持在 **純前端、單頁應用、零後端依賴** 的設計。
