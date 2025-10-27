"use client";

// 重新匯出所有 API hooks，保持向後兼容性
// 新的模組化結構位於 hooks/api/ 目錄下

// Re-export everything from the new modular API structure
export * from "./api";

// Note: 原本的 useAPI.ts 已重構為模組化結構
// 所有功能保持不變，但現在組織在不同的文件中：
// - hooks/api/shared/auth.ts - 認證相關
// - hooks/api/shared/types.ts - 類型定義
// - hooks/api/shared/constants.ts - 常量
// - hooks/api/course.ts - 課程相關 hooks
// - hooks/api/group.ts - 群組相關 hooks
// - hooks/api/user.ts - 用戶相關 hooks
// - hooks/api/contribution.ts - 投稿相關 hooks
// - hooks/api/coin.ts - 幣值/交易相關 hooks
// - hooks/api/coupon.ts - 優惠券相關 hooks
// - hooks/api/content.ts - 內容管理相關 hooks (Role, Tutor, Tag, Category)
// - hooks/api/stats.ts - 統計相關 hooks
// - hooks/api/auth.ts - 認證相關 hooks
// - hooks/api/misc.ts - 雜項 hooks (Landing Page 等)
// - hooks/api/index.ts - 統一匯出