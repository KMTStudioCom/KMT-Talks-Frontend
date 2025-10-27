import useJWT from "@/hooks/useJWT";
import {
  LayoutPanelLeft,
  Tv,
  PieChart,
  Layers,
  User,
  BookUser,
  Shapes,
  Tag,
  Ticket,
  Inbox,
  ListVideo,
} from "lucide-react";

// 權限等級定義
export const PERMISSIONS = {
  GLOBAL_ADMIN: "GLOBAL_ADMIN",
  GROUP_OWNER: "GROUP_OWNER",
  GROUP_ADMIN: "GROUP_ADMIN",
  EDITOR: "EDITOR",
} as const;

// 權限等級排序（數字越小權限越高）
export const PERMISSION_LEVELS = {
  [PERMISSIONS.GLOBAL_ADMIN]: 1,
  [PERMISSIONS.GROUP_OWNER]: 2,
  [PERMISSIONS.GROUP_ADMIN]: 3,
  [PERMISSIONS.EDITOR]: 4,
} as const;

// 權限等級描述
export const PERMISSION_DESCRIPTIONS = {
  [PERMISSIONS.GLOBAL_ADMIN]: "全域管理員 – 擁有整個平台的所有管理權限",
  [PERMISSIONS.GROUP_OWNER]: "群組擁有者 – 管理所屬群組與其成員",
  [PERMISSIONS.GROUP_ADMIN]: "群組管理員 – 維護群組內容與講師",
  [PERMISSIONS.EDITOR]: "編輯者 – 編輯課程與內容",
} as const;

// 功能權限配置
export const FEATURE_PERMISSIONS = {
  dashboard: [
    PERMISSIONS.GLOBAL_ADMIN,
    PERMISSIONS.GROUP_OWNER,
    PERMISSIONS.GROUP_ADMIN,
    PERMISSIONS.EDITOR,
  ],
  channels: [
    PERMISSIONS.GLOBAL_ADMIN,
    PERMISSIONS.GROUP_OWNER,
    PERMISSIONS.GROUP_ADMIN,
    PERMISSIONS.EDITOR,
  ],
  courses: [
    PERMISSIONS.GLOBAL_ADMIN,
    PERMISSIONS.GROUP_OWNER,
    PERMISSIONS.GROUP_ADMIN,
    PERMISSIONS.EDITOR,
  ],
  analytics: [PERMISSIONS.GLOBAL_ADMIN, PERMISSIONS.GROUP_OWNER],
  layout: [PERMISSIONS.GLOBAL_ADMIN],
  users: [PERMISSIONS.GLOBAL_ADMIN, PERMISSIONS.GROUP_OWNER],
  tutors: [
    PERMISSIONS.GLOBAL_ADMIN,
    PERMISSIONS.GROUP_OWNER,
    PERMISSIONS.GROUP_ADMIN,
  ],
  categories: [PERMISSIONS.GLOBAL_ADMIN, PERMISSIONS.GROUP_OWNER],
  tags: [
    PERMISSIONS.GLOBAL_ADMIN,
    PERMISSIONS.GROUP_OWNER,
    PERMISSIONS.GROUP_ADMIN,
  ],
  coupons: [PERMISSIONS.GLOBAL_ADMIN, PERMISSIONS.GROUP_OWNER],
  contributions: [PERMISSIONS.GLOBAL_ADMIN],
} as const;

// 統一的管理功能配置
export const ADMIN_FEATURES = {
  dashboard: {
    key: "dashboard" as const,
    title: "主控板",
    description: "查看整體營運狀況、即時統計數據與系統概覽",
    href: "/dashboard",
    icon: LayoutPanelLeft,
    activeExact: true,
  },
  channels: {
    key: "channels" as const,
    title: "頻道",
    description: "新增、編輯或刪除頻道並管理底下所有課程與影片內容",
    href: "/dashboard/channels",
    icon: Tv,
    activeExact: false,
  },
  courses: {
    key: "courses" as const,
    title: "課程",
    description: "管理所有課程與影片內容",
    href: "/dashboard/courses",
    icon: ListVideo,
    activeExact: false,
  },
  analytics: {
    key: "analytics" as const,
    title: "分析",
    description: "瀏覽使用者行為、觀看時數與各項關鍵指標分析報表",
    href: "/dashboard/analytics",
    icon: PieChart,
    activeExact: true,
  },
  layout: {
    key: "layout" as const,
    title: "首頁板塊",
    description: "拖放並配置首頁區塊，決定使用者的首頁內容",
    href: "/dashboard/layout",
    icon: Layers,
    activeExact: true,
  },
  users: {
    key: "users" as const,
    title: "使用者",
    description: "檢視與管理全站會員帳號、權限",
    href: "/dashboard/users",
    icon: User,
    activeExact: true,
  },
  tutors: {
    key: "tutors" as const,
    title: "講師",
    description: "維護講師資料",
    href: "/dashboard/tutors",
    icon: BookUser,
    activeExact: true,
  },
  categories: {
    key: "categories" as const,
    title: "分類",
    description: "建立或修改分類",
    href: "/dashboard/categories",
    icon: Shapes,
    activeExact: true,
  },
  tags: {
    key: "tags" as const,
    title: "標籤",
    description: "維護標籤資料，方便快速標記與篩選課程",
    href: "/dashboard/tags",
    icon: Tag,
    activeExact: true,
  },
  coupons: {
    key: "coupons" as const,
    title: "優惠券",
    description: "建立折扣碼、設定使用條件並追蹤優惠券成效",
    href: "/dashboard/coupons",
    icon: Ticket,
    activeExact: true,
  },
  contributions: {
    key: "contributions" as const,
    title: "投稿",
    description: "審核與管理用戶投稿",
    href: "/dashboard/contributions",
    icon: Inbox,
    activeExact: false,
  },
} as const;

export type PermissionKey = keyof typeof PERMISSIONS;
export type PermissionValue = (typeof PERMISSIONS)[PermissionKey];
export type FeatureKey = keyof typeof FEATURE_PERMISSIONS;
export type AdminFeature = (typeof ADMIN_FEATURES)[FeatureKey];

export default function usePermissions() {
  const { jwtData } = useJWT();

  // 檢查用戶是否有管理員權限
  const hasAdminAccess = (): boolean => {
    if (!jwtData || !jwtData.global_roles) return false;
    return jwtData.global_roles.some((role: string) =>
      Object.values(PERMISSIONS).includes(role as PermissionValue),
    );
  };

  // 檢查用戶是否有特定功能的權限
  const hasPermission = (requiredPermissions: string[]): boolean => {
    if (!jwtData || !jwtData.global_roles) return false;
    return jwtData.global_roles.some((role: string) =>
      requiredPermissions.includes(role),
    );
  };

  // 檢查用戶是否有特定功能的權限（使用功能名稱）
  const hasFeatureAccess = (featureName: FeatureKey): boolean => {
    return hasPermission([...FEATURE_PERMISSIONS[featureName]]);
  };

  // 獲取用戶的最高權限等級
  const getUserPermissionLevel = (): PermissionValue | null => {
    if (!jwtData || !jwtData.global_roles) return null;

    const userPermissions = jwtData.global_roles.filter((role: string) =>
      Object.values(PERMISSIONS).includes(role as PermissionValue),
    );

    if (userPermissions.length === 0) return null;

    // 返回權限等級最高的角色
    return userPermissions.reduce((highest: string, current: string) => {
      return PERMISSION_LEVELS[current as PermissionValue] <
        PERMISSION_LEVELS[highest as PermissionValue]
        ? current
        : highest;
    }) as PermissionValue;
  };

  // 獲取用戶的所有權限
  const getUserPermissions = (): PermissionValue[] => {
    if (!jwtData || !jwtData.global_roles) return [];
    return jwtData.global_roles.filter((role: string) =>
      Object.values(PERMISSIONS).includes(role as PermissionValue),
    ) as PermissionValue[];
  };

  // 獲取權限描述
  const getPermissionDescription = (permission: PermissionValue): string => {
    return PERMISSION_DESCRIPTIONS[permission];
  };

  // 檢查是否為高權限功能
  const isHighPrivilegeFeature = (
    featureName: FeatureKey,
    userPermission: PermissionValue,
  ): boolean => {
    const restrictedFeatures = [...FEATURE_PERMISSIONS[featureName]];
    return restrictedFeatures.includes(userPermission);
  };

  // 獲取用戶可存取的功能列表
  const getAccessibleFeatures = (): AdminFeature[] => {
    return Object.values(ADMIN_FEATURES).filter((feature) =>
      hasFeatureAccess(feature.key),
    );
  };

  // 獲取特定功能的配置
  const getFeatureConfig = (featureName: FeatureKey): AdminFeature => {
    return ADMIN_FEATURES[featureName];
  };

  // 獲取功能的權限要求
  const getFeatureRequirements = (featureName: FeatureKey): string[] => {
    return [...FEATURE_PERMISSIONS[featureName]];
  };

  return {
    // 數據
    jwtData,

    // 常量
    PERMISSIONS,
    PERMISSION_LEVELS,
    PERMISSION_DESCRIPTIONS,
    FEATURE_PERMISSIONS,
    ADMIN_FEATURES,

    // 方法
    hasAdminAccess,
    hasPermission,
    hasFeatureAccess,
    getUserPermissionLevel,
    getUserPermissions,
    getPermissionDescription,
    isHighPrivilegeFeature,
    getAccessibleFeatures,
    getFeatureConfig,
    getFeatureRequirements,
  };
}
