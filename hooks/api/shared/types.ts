// ==================== BASE TYPES ====================
export interface User {
  created_at: string;
  uid: string;
  name: string;
  email: string;
  full_name: string | null;
  enable: boolean;
  avatar_uri: string;
}

export interface Course {
  id: number;
  created_at: string;
  name: string;
  description: string;
  group_id: number;
  enable: boolean;
  banner_uri: string | null;
  tutors: Tutor[];
  tags: Tag[];
  view_scope: string;
  error_code: null;
  last_updated_at: string | null;
  category: null | {
    name: string;
    description: string;
    id: number;
    icon_uri: null | string;
    created_at: string;
  };
}

export interface Tutor {
  created_at?: string;
  name: string; // 姓名
  description: string;
  website: string;
  avatar_uri: string;
  title: string; // 職稱
  id?: number;
}

export interface Tag {
  id: number;
  name: string;
  description: string;
}

export interface CourseContent {
  id: number;
  title: string;
  course_id: number;
  order: number;
  data: string | null;
  type: string;
  status: string;
  description: string | null;
  err_code: null | string;
  max_duration_seconds: number | null;
  summary: string | null;
  last_updated_at: string | null;
  ready_to_stream_at: string | null;
  thumbnail_uri: string | null;
  banner_uri: string | null;
  created_at: string | null;
}

// 基礎的課程內容介面
interface BaseCourseContent {
  type: string;
  title: string;
  description: string;
  summary: string;
  order: number;
  course_id: number;
  thumbnail_uri?: string;
}

// 可用的課程內容
interface AvailableCourseContent extends BaseCourseContent {
  status: "available";
  signed_uri: string;
  expires_at: number;
  max_duration_seconds: number;
  thumbnail_uri: string;
}

// 其他狀態的課程內容
interface OtherStatusCourseContent extends BaseCourseContent {
  status: string; // 或者可以明確列舉其他可能的狀態
  signed_uri?: string;
  expires_at?: number;
  max_duration_seconds?: number;
}

// 最終的聯合類型
export type CourseContentInfo =
  | AvailableCourseContent
  | OtherStatusCourseContent;

export type Group = {
  id: number;
  name: string;
  description: string;
  owner: string;
  enable: boolean;
  banner_uri: string;
  icon_uri: string | null;
  tags: Tag[];
  view_scope: "public" | "group";
  created_at: string;
  roles: {
    id: number;
    name: string;
  }[];
  courses_count: number;
};

export type GroupsResponse = {
  groups: Group[];
  count: number;
};

export type RoleWithPermissions = {
  role: Role;
  permissions: Permission[];
};

export type Role = {
  id: number;
  name: string;
  permission_scope?: "public" | "private" | "group";
};

export type Permission = {
  id: number;
  scope: "group";
  action: string;
};

// Group members
export interface GroupMemberRole {
  id: number;
  name: string;
}

export interface GroupMember {
  uid: string;
  name: string;
  email: string;
  avatar_uri: string;
  roles: GroupMemberRole[];
}

export type ActivityHistory = {
  course_id: number;
  first_view_at: string;
  last_view_at: string;
  name: string;
  description: string;
  banner_uri: string;
  tutor: string[];
  tags: string[];
  last_view_content_info: {
    content_id: number;
    last_view_at: string;
    first_view_at: string;
    watched_second: number;
    total_watched_second: number;
    title: string;
    description: string;
    order: number;
    summary: string;
    max_duration_seconds: number;
  };
};

export interface LandingPageCourseSection {
  title: string;
  isOpen: boolean;
  courses: Course[];
  description: string;
}

interface UserResponse {
  data: User[];
  count: number;
}

// Define the wrapper response type based on OpenAPI spec
interface User_info_and_groups_data {
  user_info: User;
  private_courses: number[];
  groups_and_roles: any[]; // Define more accurately if needed
}

interface TutorResponse {
  data: Tutor[];
  count: number;
}

interface TagResponse {
  data: Tag[];
  count: number;
}

export interface Category {
  id: number;
  created_at: string;
  name: string;
  description: string | null;
  icon_uri: string | null;
}

interface CategoryResponse {
  data: Category[];
  count: number;
}

// ==================== COURSE UNLOCKING ====================
export interface UnlockCourseResponse {
  success: boolean;
  detail?: string;
  error_code?: string;
}

export interface UnlockedCourse extends Course {} // Assuming Course_data maps to existing Course

export interface UnlockedCoursesResponse {
  success: boolean;
  courses: UnlockedCourse[];
  total: number;
}

// ==================== COIN & TRANSACTIONS ====================
export interface UserBalanceResponse {
  uid: string;
  balance: number;
  created_at?: string; // Optional based on example
  updated_at?: string; // Optional based on example
}

export enum TransactionType {
  COURSE_UNLOCK = "course_unlock",
  DAILY_CHECKIN = "daily_checkin",
  MANUAL_ADJUSTMENT = "manual_adjustment",
  INITIAL_BALANCE = "initial_balance",
  // Add other types as needed
}

export enum TransactionStatus {
  COMPLETED = "completed",
  PENDING = "pending",
  FAILED = "failed",
  // Add other statuses as needed
}

export interface TransactionData {
  txid: string;
  from: string;
  to: string;
  value: number;
  original_value: number | null;
  coupon: string | null;
  data: Record<string, any>;
  created_at: string;
}

export type TransactionResponse = TransactionData;

export interface ListTransactionsResponse {
  data: TransactionData[];
  count: number;
}

export interface DailyCheckinResponse {
  success: boolean;
  message: string;
  earned_amount?: number; // Based on potential API behavior
  streak?: number; // Based on potential API behavior
}

export interface DailyCheckinInfoResponse {
  uid: string;
  last_checkin: string | null;
  today_already_checkedin: boolean;
  today_checkin_at: string | null;
  this_month_checkin: Array<{
    date: string;
  }>;
}

// ==================== COUPONS ====================
export enum CouponType {
  FIXED = "exact_amount",
  PERCENTAGE = "percentage",
  FULL_ORDER = "full_order",
}

export interface CouponData {
  name: string;
  coupon_type: CouponType;
  valid_from: string;
  valid_until: string;
  coupon_code: string;
  description: string | null;
  amount: number | null;
  percentage: number | null;
  max_usage: number | null;
  per_user_limit: number | null;
  target_course: number | null;
  is_active: boolean;
  id: number;
  created_at: string;
  updated_at: string;
  used_count: number;
  created_by: string;
  deleted_at: string | null;
}

export type CouponResponse = CouponData;
export type UpdateCouponResponse = CouponData; // Response is the updated CouponData

export interface CouponCreateData {
  name: string;
  coupon_type: CouponType;
  valid_from: string; // ISO 8601 format date-time string
  valid_until: string; // ISO 8601 format date-time string
  coupon_code: string;
  description?: string | null;
  amount?: number | null;
  percentage?: number | null;
  max_usage?: number | null;
  per_user_limit?: number | null;
  target_course?: number | null;
  is_active?: boolean;
}

export interface CouponUpdateData {
  name?: string;
  coupon_type?: CouponType;
  valid_from?: string; // ISO 8601 format date-time string
  valid_until?: string; // ISO 8601 format date-time string
  description?: string | null;
  amount?: number | null;
  percentage?: number | null;
  max_usage?: number | null;
  per_user_limit?: number | null;
  target_course?: number | null;
  is_active?: boolean;
}

// Add this interface for the list response
interface CouponListResponse {
  data: CouponData[];
  count: number;
}

// ==================== SEARCH ====================
interface CourseSearchResponse {
  data: Course[];
  count: number;
}

// ==================== CONTRIBUTIONS ====================
export interface Contribution {
  id: number;
  course_name: string;
  created_at: string;
  status:
    | "pending"
    | "approve"
    | "reject"
    | "process_pending"
    | "processing"
    | "release_pending"
    | "released";
  contribution_uid: string;
}

export interface ContributionListResponse {
  data: Contribution[];
  count: number;
}

export interface ContributionDetail {
  id: number;
  created_at: string;
  course_name: string;
  course_description: string;
  course_pilot_yt_link: string;
  course_full_length: string;
  course_tutor: Array<{ name: string; description: string }>;
  is_ai_related: boolean;
  is_all_finished: boolean;
  syllabus_link: string;
  contributor_name: string;
  contributor_email: string;
  use_ai_tool: string[];
  argeement_original: boolean;
  argeement_full_finish: boolean;
  argeement_cooperate: boolean;
  status:
    | "pending"
    | "approve"
    | "reject"
    | "process_pending"
    | "processing"
    | "release_pending"
    | "released";
  google_drive_link: string | null;
  contribution_uid: string;
  youtube_playlist_link: string | null;
  google_drive_folder_id: string | null;
  youtube_playlist_metadata: any;
  google_drive_video_metadata: any;
  course_owner_uid: string | null;
  group_id: number | null;
  course_id: number | null;
  contract_unsigned_pdf_download_link?: string | null;
  contract_signed_pdf_download_link?: string | null;
}

export interface SubmitFilesPayload {
  course_description?: string | null;
}

export interface VideoInfo {
  video_order: number;
  file_name: string;
  video_title: string;
  summary: string;
  video_description: string;
  video_thumbnail: string;
}

export interface VideoInfoUpdate {
  video_order: number;
  file_name: string;
  video_title: string;
  summary: string;
  video_description: string;
}

export interface UpdateCourseInfoPayload {
  video_list: VideoInfoUpdate[];
}

export interface ContributionUploadResponse {
  status: string;
  message: string;
  data: {
    content_name?: string;
    gdrive_file_id: string;
    gdrive_view_link: string;
    filename: string;
    file_size: number;
  };
}

export interface ContentThumbnailUploadParams {
  file: File;
  content_name: string;
}

export interface ContentVideoUploadParams {
  file: File;
  content_name: string;
}

export interface ContentSubtitleUploadParams {
  file: File;
  content_name: string;
}

interface MailingAddressData {
  address: string;
  postcode: number;
  recipient_name: string;
  created_at?: string;
  send_at?: string | null;
  is_mailed?: boolean;
}

export interface ContractUploadResponse {
  status: string;
  message: string;
  data: {
    gdrive_file_id: string;
    gdrive_view_link: string;
    filename: string;
    file_size: number;
  };
}

// ==================== STATS ====================
export interface ContentViewCountItem {
  content_id: string;
  date: string;
  minutes: number;
}

export interface StatsViewCountResponse {
  data: ContentViewCountItem[];
  count: number;
  success?: boolean;
}

export interface CourseViewRankItem {
  course_id: number;
  name: string;
  total_minutes: number;
  banner_uri: string;
}

export interface CourseViewRankResponse {
  data: CourseViewRankItem[];
  count: number;
  success?: boolean;
}

export interface ContentViewRankItem {
  content_id: string;
  title?: string;
  name?: string; // fallback
  course_id?: number;
  total_minutes: number;
  banner_uri?: string;
}

export interface ContentViewRankResponse {
  data: ContentViewRankItem[];
  count: number;
  success?: boolean;
}

export type RangeType = "week" | "month" | "year";

// ==================== AUTH ====================
export interface VerifyAndIssuePayload {
  token: string; // external token
}

// ==================== GROUP ====================
interface UploadGroupImageResponse {
  image_uri: string;
}

export interface CreateGroupPayload {
  name: string;
  view_scope: "public" | "group";
}

export interface UpdateGroupPayload {
  name?: string;
  description?: string;
  view_scope?: "public" | "private" | "group";
}

// ==================== COURSE ====================
export interface CoursePayload {
  name: string;
  description?: string;
  group_id: number;
  view_scope: "public" | "group";
  banner_uri?: string | null;
  tutors: number[];
}

// Export all response interfaces that were defined but not exported
export type {
  UserResponse,
  User_info_and_groups_data,
  TutorResponse,
  TagResponse,
  CategoryResponse,
  CouponListResponse,
  CourseSearchResponse,
  MailingAddressData,
  UploadGroupImageResponse,
};
