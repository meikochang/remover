# NotebookLM Watermark Remover

一個基於反向 Alpha 混合技術的 NotebookLM 浮水印移除工具。

## 🎯 功能特色

- ✅ **100% 客戶端處理** - 所有操作在瀏覽器完成，圖片不上傳
- ✅ **隱私優先** - 您的圖片永遠不會離開您的裝置
- ✅ **數學精確** - 基於反向 Alpha 混合公式，非 AI 修補
- ✅ **簡單易用** - 拖放介面，即時處理

## 🔧 技術原理

### NotebookLM 浮水印生成方式

NotebookLM 使用標準 Alpha 混合添加浮水印：

```
watermarked = α × watermark + (1 - α) × original
```

其中：
- `watermarked`: 帶浮水印的像素值
- `α`: Alpha 通道值（0.0 - 1.0）
- `watermark`: 浮水印顏色值（深色文字）
- `original`: 我們要恢復的原始像素值

### 反向求解

要移除浮水印，我們反向求解 `original`：

```
original = (watermarked - α × watermark) / (1 - α)
```

## 🚀 使用方法

### 線上版本

1. 開啟 `index.html`
2. 拖放或點擊選擇您的 NotebookLM 圖片
3. 工具會自動處理並移除浮水印
4. 下載清理後的圖片

### 本地開發

```bash
# 直接開啟 HTML 檔案
open notebooklm-remover/index.html

# 或使用本地伺服器
npx serve notebooklm-remover
```

## 📁 檔案結構

```
notebooklm-remover/
├── index.html              # 主頁面
├── core/
│   ├── alphaMap.js        # Alpha 映射計算
│   ├── blendModes.js      # 反向混合演算法
│   └── watermarkEngine.js # 主引擎
├── assets/
│   └── nb_watermark_capture.png  # 浮水印捕獲樣本
└── README.md
```

## ⚠️ 重要說明

### 獲取浮水印樣本

要讓此工具正常工作，您需要：

1. **準備純色背景圖片**（建議使用白色或淺色背景）
2. **通過 NotebookLM 生成帶浮水印的圖片**
3. **裁剪浮水印區域**（右下角的 "© NotebookLM"）
4. **保存為 `assets/nb_watermark_capture.png`**

### 浮水印位置檢測

NotebookLM 的浮水印通常位於：
- 位置：右下角
- 大小：自動檢測（建議手動測量）
- 邊距：需要根據實際情況調整

## 🔍 限制

- 僅移除**可見浮水印**（右下角的文字和 Logo）
- 不移除隱形/隱寫術浮水印
- 針對 NotebookLM 當前的浮水印模式設計（2026 年初）

## 📄 法律聲明

此工具僅供**個人和教育用途**。

移除浮水印可能涉及法律問題，取決於您的司法管轄區和圖片的預期用途。使用者需自行確保其使用符合適用法律、服務條款和智慧財產權。

作者不支持或鼓勵將此工具用於侵犯版權、不實陳述或任何其他非法目的。

**本軟體按「現狀」提供，不提供任何明示或暗示的保證。**

## 📜 授權

MIT License

## 🔗 相關連結

- 基於 [Gemini Watermark Remover](https://github.com/journey-ad/gemini-watermark-remover) 的技術
- [反向 Alpha 混合技術說明](https://allenkuo.medium.com/removing-gemini-ai-watermarks-a-deep-dive-into-reverse-alpha-blending-bbbd83af2a3f)
