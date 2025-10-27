"use client";
import { useRouter, useParams } from "next/navigation";
import { useState } from "react";
import {
  useContribution,
  useReleaseContribution,
  useApproveContribution,
  useRejectContribution,
  useCourses,
  useCourseContent,
} from "@/hooks/useAPI";
import Loader from "@/components/Loader";
import ErrorComponent from "@/components/Error";
import { Badge } from "@/components/ui/badge";
import { CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import ContractDropdownButton from "@/components/ContractDropdownButton";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  ExternalLink,
  Loader as LoaderIcon,
  Info,
  Video,
  User as UserIcon,
  Users as UsersIcon,
  BrainCircuit,
  ShieldCheck,
  Gavel,
  Cloud,
  Link as LinkIcon,
  Calendar,
  Hash,
  FileText,
  Clock,
  Mail,
  Rocket,
  FileVideo,
  MapPin,
  Home,
  Package,
} from "lucide-react";
import {
  STATUS_CONFIG,
  getStatusConfig,
  type StatusType,
} from "@/lib/status-config";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// Utility functions
const getYouTubeEmbedUrl = (url: string): string | null => {
  const videoId = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
  )?.[1];
  return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
};
const isValidUrl = (urlString: string | null | undefined): boolean => {
  if (!urlString) return false;
  try {
    const url = new URL(urlString);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (_) {
    return false;
  }
};

const getStatusBadge = (status: string) => {
  const config = getStatusConfig(status);
  const IconComponent = config.icon;

  return (
    <Badge
      variant="outline"
      className={`${config.style} flex items-center gap-2 px-3 py-1`}
    >
      <IconComponent className="h-4 w-4" />
      {config.text}
    </Badge>
  );
};

// Component types
interface ContributionData {
  id: number;
  contribution_uid: string;
  course_name: string;
  course_description: string;
  course_full_length: string;
  created_at: string;
  status: StatusType;
  course_pilot_yt_link: string;
  contributor_name: string;
  contributor_email: string;
  course_tutor: Array<{ name: string; description: string }>;
  use_ai_tool: string[];
  argeement_original: boolean;
  argeement_full_finish: boolean;
  argeement_cooperate: boolean;
  youtube_playlist_link?: string | null;
  google_drive_link?: string | null;
  group_id?: number | null;
  course_id?: number | null;
  syllabus_link?: string | null;
  // Newly surfaced fields
  is_ai_related: boolean;
  is_all_finished: boolean;
  google_drive_folder_id?: string | null;
  youtube_playlist_metadata?: unknown | null;
  google_drive_video_metadata?: unknown | null;
  course_owner_uid?: string | null;
  mailing_address?: {
    address: string;
    postcode: number;
    recipient_name: string;
    created_at: string;
    is_mailed: boolean;
    send_at: string | null;
  } | null;
}

// Sub-components
const InfoCard = ({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) => (
  <div
    className={`bg-surface-1 border-b border-black/5 p-3 sm:rounded-xl sm:border sm:p-4 dark:border-white/5`}
  >
    <div className="pb-4">
      <div className="flex items-center gap-3">
        <div className="bg-surface-2 rounded-lg border border-black/5 p-2 dark:border-white/5">
          <Icon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
        </div>
        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </CardTitle>
      </div>
    </div>
    <div className="pt-0">{children}</div>
  </div>
);

const InfoField = ({
  label,
  children,
  icon: Icon,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  icon?: React.ElementType;
  className?: string;
}) => (
  <div className={className}>
    <div className="mb-2 flex items-center gap-2">
      {Icon && <Icon className="h-4 w-4 text-gray-500 dark:text-gray-400" />}
      <h3 className="font-medium text-gray-700 dark:text-gray-300">{label}</h3>
    </div>
    <div className="ml-6 text-gray-600 dark:text-gray-400">{children}</div>
  </div>
);

const BasicInfoCard = ({
  contribution,
}: {
  contribution: ContributionData;
}) => {
  const isSyllabusLinkValid = isValidUrl(contribution.syllabus_link);

  return (
    <InfoCard icon={Info} title="基本資訊">
      <div className="space-y-4">
        <InfoField label="課程名稱" icon={FileText}>
          <p className="font-medium">{contribution.course_name}</p>
        </InfoField>
        <InfoField label="描述" icon={FileText}>
          <p>{contribution.course_description}</p>
        </InfoField>
        <InfoField label="課程長度" icon={Clock}>
          <p>{contribution.course_full_length}</p>
        </InfoField>
        {contribution.syllabus_link && (
          <InfoField label="教學大綱" icon={FileText}>
            {isSyllabusLinkValid ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="link"
                    className="h-auto p-0 text-blue-600 hover:underline"
                  >
                    查看教學大綱
                    <ExternalLink className="ml-1 inline-block h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>即將前往外部網站</AlertDialogTitle>
                    <AlertDialogDescription>
                      您即將被重新導向到一個外部連結。請確認您是否要前往此網頁：
                      <br />
                      <strong className="text-foreground font-semibold break-words">
                        {contribution.syllabus_link}
                      </strong>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>取消</AlertDialogCancel>
                    <AlertDialogAction asChild>
                      <a
                        href={contribution.syllabus_link!}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        繼續
                      </a>
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <p>{contribution.syllabus_link}</p>
            )}
          </InfoField>
        )}
        <InfoField label="建立時間" icon={Calendar}>
          <p>{new Date(contribution.created_at).toLocaleString()}</p>
        </InfoField>
      </div>
    </InfoCard>
  );
};

const CourseContentsCard = ({
  contents,
}: {
  contents: import("@/hooks/useAPI").CourseContent[] | undefined;
}) => {
  const getStatusBadgeForContent = (status: string) => {
    const statusConfig: Record<string, { style: string; text: string }> = {
      available: {
        style:
          "bg-green-100 text-green-800 dark:text-green-800 border-green-200",
        text: "可用",
      },
      processing: {
        style:
          "bg-yellow-100 text-yellow-800 dark:text-yellow-800 border-yellow-200",
        text: "處理中",
      },
      pending: {
        style: "bg-gray-100 text-gray-800 dark:text-gray-800 border-gray-200",
        text: "等待中",
      },
      error: {
        style: "bg-red-100 text-red-800 dark:text-red-800 border-red-200",
        text: "錯誤",
      },
      uploading: {
        style: "bg-blue-100 text-blue-800 dark:text-blue-800 border-blue-200",
        text: "上傳中",
      },
    };

    const config = statusConfig[status] || {
      style: "bg-gray-100 text-gray-800 border-gray-200",
      text: status,
    };

    return (
      <Badge variant="outline" className={`${config.style} px-2 py-1 text-xs`}>
        {config.text}
      </Badge>
    );
  };

  return (
    <InfoCard icon={FileVideo} title="課程內容">
      <div className="space-y-4">
        {contents?.map((item) => (
          <div
            key={item.id}
            className="group flex items-center gap-4 rounded-xl border-[0.5px] border-gray-500/10 bg-linear-to-b from-white to-white/50 px-4 py-3 shadow-md shadow-black/5 hover:from-gray-50 dark:border-gray-700/30 dark:from-white/5 dark:to-white/2.5 dark:hover:from-slate-500/30 dark:hover:to-slate-500/15"
          >
            {/* 縮圖 */}
            <div className="relative aspect-video w-20 flex-shrink-0 overflow-hidden rounded-lg border border-gray-500/10 sm:w-32 dark:border-gray-700/30">
              {item.thumbnail_uri ? (
                <img
                  src={item.thumbnail_uri}
                  alt={item.title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="bg-surface-3 flex h-full w-full items-center justify-center text-gray-500">
                  <FileVideo className="h-6 w-6" />
                </div>
              )}
              {/* 順序標籤 */}
              <div className="bg-surface-3 absolute top-1 left-1 rounded-sm px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 dark:text-gray-300">
                {item.order}
              </div>
            </div>

            {/* 內容資訊 */}
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="mb-2 flex items-start justify-between gap-2">
                <h4 className="line-clamp-2 font-medium text-gray-900 dark:text-gray-100">
                  {item.title}
                </h4>
                {getStatusBadgeForContent(item.status)}
              </div>

              {item.summary && (
                <p className="mb-2 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                  {item.summary}
                </p>
              )}

              {/* 額外資訊 */}
              <div className="flex flex-wrap gap-1 text-xs text-gray-500 dark:text-gray-400">
                {item.max_duration_seconds && (
                  <span>
                    {Math.floor(item.max_duration_seconds / 60)}:
                    {(item.max_duration_seconds % 60)
                      .toString()
                      .padStart(2, "0")}
                  </span>
                )}
                {item.max_duration_seconds && item.created_at && <span>·</span>}
                {item.created_at && (
                  <span>{new Date(item.created_at).toLocaleDateString()}</span>
                )}
              </div>

              {/* 錯誤資訊 */}
              {item.err_code && (
                <div className="mt-2 text-xs text-red-600 dark:text-red-400">
                  錯誤代碼: {item.err_code}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </InfoCard>
  );
};

const VideoPreviewCard = ({ embedUrl }: { embedUrl: string }) => (
  <InfoCard icon={Video} title="試播影片">
    <div className="border-surface-2 aspect-video overflow-hidden rounded-lg border">
      <iframe
        src={embedUrl}
        className="h-full w-full"
        allowFullScreen
        title="Course Pilot Video"
      />
    </div>
  </InfoCard>
);

const ContributorInfoCard = ({
  contribution,
}: {
  contribution: ContributionData;
}) => (
  <InfoCard icon={UserIcon} title="投稿者資訊">
    <div className="space-y-4">
      <InfoField label="姓名" icon={UserIcon}>
        <p className="font-medium">{contribution.contributor_name}</p>
      </InfoField>
      <InfoField label="Email" icon={Mail}>
        <p className="text-blue-600">{contribution.contributor_email}</p>
      </InfoField>
    </div>
  </InfoCard>
);

const MailingAddressCard = ({
  contribution,
}: {
  contribution: ContributionData;
}) => {
  if (!contribution.mailing_address) return null;

  const { address, postcode, recipient_name, created_at, is_mailed, send_at } =
    contribution.mailing_address;

  return (
    <InfoCard icon={Home} title="地址資訊">
      <div className="space-y-4">
        <InfoField label="收件人" icon={UserIcon}>
          <p className="font-medium">{recipient_name}</p>
        </InfoField>
        <InfoField label="地址" icon={MapPin}>
          <p>
            <span className="font-mono">{postcode}</span> {address}
          </p>
        </InfoField>
        <InfoField label="寄送狀態" icon={Mail}>
          <div className="flex items-center gap-2">
            <div
              className={`rounded-full p-1 ${is_mailed ? "bg-green-100 dark:bg-green-900/40" : "bg-yellow-100 dark:bg-yellow-900/40"}`}
            >
              {is_mailed ? (
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              ) : (
                <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              )}
            </div>
            <span className="font-medium text-gray-700 dark:text-gray-300">
              {is_mailed ? "已寄送" : "待寄送"}
            </span>
          </div>
        </InfoField>
        {send_at && (
          <InfoField label="寄送時間" icon={Calendar}>
            <p>{new Date(send_at).toLocaleString()}</p>
          </InfoField>
        )}
      </div>
    </InfoCard>
  );
};

const TutorsCard = ({
  tutors,
}: {
  tutors: ContributionData["course_tutor"];
}) => (
  <InfoCard icon={UsersIcon} title="講師">
    <div className="space-y-4">
      {tutors.map((tutor, idx) => (
        <div
          key={idx}
          className="border-surface-3 bg-surface-2 rounded-lg border p-4"
        >
          <div className="flex items-start gap-3">
            <div className="bg-surface-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
              <UserIcon className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="mb-1 text-base font-semibold text-gray-900 dark:text-gray-100">
                {tutor.name}
              </h4>
              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                {tutor.description}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  </InfoCard>
);

const AIToolsCard = ({ tools }: { tools: string[] }) => (
  <InfoCard icon={BrainCircuit} title="AI 工具">
    <div className="flex flex-wrap gap-2">
      {tools.map((tool, idx) => (
        <Badge
          key={idx}
          variant="outline"
          className="border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
        >
          {tool}
        </Badge>
      ))}
    </div>
  </InfoCard>
);

const AgreementsCard = ({
  contribution,
}: {
  contribution: ContributionData;
}) => {
  const agreements = [
    {
      key: "argeement_original",
      label: "原創內容",
      value: contribution.argeement_original,
    },
    {
      key: "argeement_full_finish",
      label: "保證完成",
      value: contribution.argeement_full_finish,
    },
    {
      key: "argeement_cooperate",
      label: "願意合作",
      value: contribution.argeement_cooperate,
    },
  ];

  return (
    <InfoCard icon={ShieldCheck} title="同意項目">
      <div className="space-y-3">
        {agreements.map(({ key, label, value }) => (
          <div
            key={key}
            className="border-surface-2 flex items-center gap-3 rounded-lg border p-3"
          >
            <div
              className={`rounded-full p-1 ${value ? "bg-green-100 dark:bg-green-900/40" : "bg-red-100 dark:bg-red-900/40"}`}
            >
              {value ? (
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              ) : (
                <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
              )}
            </div>
            <span className="font-medium text-gray-700 dark:text-gray-300">
              {label}
            </span>
          </div>
        ))}
      </div>
    </InfoCard>
  );
};

const ResourceLinksCard = ({
  contribution,
}: {
  contribution: ContributionData;
}) => {
  const links = [
    {
      href: `/submission/${contribution.contribution_uid}`,
      label: "投稿頁面",
      className: "bg-lime-600 hover:bg-lime-700 text-white",
    },
    contribution.youtube_playlist_link && {
      href: contribution.youtube_playlist_link,
      label: "YouTube",
      className: "bg-red-600 hover:bg-red-700 text-white",
    },
    contribution.google_drive_link && {
      href: contribution.google_drive_link,
      label: "Google Drive",
      className: "bg-blue-600 hover:bg-blue-700 text-white",
    },
    contribution.course_id && {
      href: `/course/${contribution.course_id}`,
      label: "課程頁面",
      className: "bg-cyan-600 hover:bg-cyan-700 text-white",
    },
    contribution.course_id && {
      href: `/dashboard/courses/${contribution.course_id}`,
      label: "課程管理",
      className: "bg-indigo-600 hover:bg-indigo-700 text-white",
    },
  ].filter(Boolean) as Array<{
    href: string;
    label: string;
    className: string;
  }>;

  if (links.length === 0) return null;

  return (
    <InfoCard icon={LinkIcon} title="相關資源">
      <div className="space-y-2">
        {links.map(({ href, label, className }) => (
          <Button
            key={label}
            asChild
            className={`w-full justify-start ${className}`}
          >
            <a href={href} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" />
              {label}
            </a>
          </Button>
        ))}
      </div>
    </InfoCard>
  );
};

const AttributesCard = ({
  contribution,
}: {
  contribution: ContributionData;
}) => {
  const items = [
    {
      key: "is_ai_related",
      label: "與 AI 相關",
      value: contribution.is_ai_related,
    },
    {
      key: "is_all_finished",
      label: "已全部完成",
      value: contribution.is_all_finished,
    },
  ];
  return (
    <InfoCard icon={ShieldCheck} title="其他屬性">
      <div className="space-y-3">
        {items.map(({ key, label, value }) => (
          <div
            key={key}
            className="border-surface-2 flex items-center gap-3 rounded-lg border p-3"
          >
            <div
              className={`rounded-full p-1 ${value ? "bg-green-100 dark:bg-green-900/40" : "bg-red-100 dark:bg-red-900/40"}`}
            >
              {value ? (
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              ) : (
                <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
              )}
            </div>
            <span className="font-medium text-gray-700 dark:text-gray-300">
              {label}
            </span>
          </div>
        ))}
      </div>
    </InfoCard>
  );
};

const JsonBlock = ({ data }: { data: unknown }) => (
  <pre className="border-surface-3 bg-surface-2 text-text max-h-80 w-full overflow-auto rounded-sm border p-3 text-xs leading-relaxed break-words whitespace-pre-wrap">
    {data ? JSON.stringify(data, null, 2) : "未提供"}
  </pre>
);

const DebugCard = ({ contribution }: { contribution: ContributionData }) => {
  const gdm = contribution.google_drive_video_metadata as
    | (Record<string, any> & {
        valid_video_count?: number;
        invalid_video_count?: number;
      })
    | null
    | undefined;
  return (
    <InfoCard icon={FileText} title="除錯資訊">
      <div className="space-y-4">
        <InfoField label="Contribution UID" icon={Hash}>
          <p className="border-surface-3 bg-surface-2 text-text rounded border px-3 py-2 font-mono text-sm">
            {contribution.contribution_uid}
          </p>
        </InfoField>
        <InfoField label="系統 ID" icon={Hash}>
          <p className="border-surface-3 bg-surface-2 text-text rounded border px-3 py-2 font-mono text-sm">
            {contribution.id}
          </p>
        </InfoField>
        <InfoField label="Course Owner UID" icon={Hash}>
          <p className="border-surface-3 bg-surface-2 text-text rounded border px-3 py-2 font-mono text-sm">
            {contribution.course_owner_uid ?? "未提供"}
          </p>
        </InfoField>
        <InfoField label="Google Drive Folder ID" icon={Cloud}>
          {contribution.google_drive_folder_id ? (
            <div className="flex items-center gap-2">
              <p className="border-surface-3 bg-surface-2 text-text w-full truncate rounded border px-3 py-2 font-mono text-sm">
                {contribution.google_drive_folder_id}
              </p>
              <Button
                asChild
                variant="outline"
                className="size-9.5 rounded px-0"
              >
                <a
                  href={`https://drive.google.com/drive/folders/${contribution.google_drive_folder_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="size-4" />
                </a>
              </Button>
            </div>
          ) : (
            <p>未提供</p>
          )}
        </InfoField>
        <InfoField label="YouTube 播放清單中繼資料" icon={FileText}>
          <JsonBlock data={contribution.youtube_playlist_metadata ?? null} />
        </InfoField>
        <InfoField label="Google Drive 影片中繼資料" icon={FileText}>
          {gdm && (
            <div className="mb-2 flex flex-wrap gap-2">
              {typeof gdm.valid_video_count === "number" && (
                <Badge className="bg-emerald-600 text-white">
                  有效影片 {gdm.valid_video_count}
                </Badge>
              )}
              {typeof gdm.invalid_video_count === "number" && (
                <Badge className="bg-rose-600 text-white">
                  無效影片 {gdm.invalid_video_count}
                </Badge>
              )}
            </div>
          )}
          <JsonBlock data={gdm ?? null} />
        </InfoField>
      </div>
    </InfoCard>
  );
};

const CouponsCard = ({ coupons }: { coupons: unknown }) => (
  <InfoCard icon={Info} title="Coupons">
    <JsonBlock data={coupons ?? null} />
  </InfoCard>
);

type DriveVideoItem = {
  file_id: string;
  file_name: string;
  video_order: number;
  video_title: string;
  video_thumbnail: string;
  video_description: string;
};

const DriveValidVideoListCard = ({
  contribution,
}: {
  contribution: ContributionData;
}) => {
  const gdm = contribution.google_drive_video_metadata as
    | { valid_video_list?: DriveVideoItem[] }
    | null
    | undefined;
  const list = Array.isArray(gdm?.valid_video_list)
    ? (gdm!.valid_video_list as DriveVideoItem[])
    : [];

  if (list.length === 0) return null;

  return (
    <InfoCard icon={Video} title="影片列表">
      <div className="flex flex-col gap-3">
        {list
          .slice()
          .sort((a, b) => a.video_order - b.video_order)
          .map((x) => {
            const title = x.video_title?.trim() || x.file_name;
            const driveLink = `https://drive.google.com/file/d/${x.file_id}/view`;
            return (
              <div
                key={`${x.file_id}-${x.video_order}`}
                className="group flex items-center gap-4 rounded-xl border-[0.5px] border-gray-500/10 bg-linear-to-b from-white to-white/50 px-4 py-3 shadow-md shadow-black/5 hover:from-gray-50 dark:border-gray-700/30 dark:from-white/5 dark:to-white/2.5 dark:hover:from-slate-500/30 dark:hover:to-slate-500/15"
              >
                <div className="relative aspect-video w-20 overflow-hidden rounded-lg border border-gray-500/10 sm:w-36 dark:border-gray-700/30">
                  {x.video_thumbnail ? (
                    <img
                      src={x.video_thumbnail}
                      alt={title}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="bg-surface-2 flex h-full w-full items-center justify-center text-gray-500">
                      <FileVideo className="h-6 w-6" />
                    </div>
                  )}
                  <div className="bg-surface-3 absolute top-1 left-1 rounded-sm px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 dark:text-gray-300">
                    {x.video_order}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium" title={title}>
                    {title}
                  </div>
                  <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    <div className="truncate" title={x.video_description}>
                      {x.video_description}
                    </div>
                  </div>
                </div>
                <Button
                  asChild
                  variant="secondary"
                  className="hidden shrink-0 sm:flex"
                >
                  <a href={driveLink} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" /> 檢視
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="shrink-0 p-2 sm:hidden"
                >
                  <a href={driveLink} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              </div>
            );
          })}
      </div>
    </InfoCard>
  );
};

// 課程相關資料子元件
const CourseRelatedContent = ({
  contribution,
}: {
  contribution: ContributionData;
}) => {
  const {
    data: courseContents,
    isPending: courseContentsPending,
    error: courseContentsError,
  } = useCourseContent(contribution.course_id!);

  return (
    !courseContentsPending &&
    courseContents &&
    courseContents.length > 0 && (
      <div className="xl:col-span-3">
        <CourseContentsCard contents={courseContents} />
      </div>
    )
  );
};

// Main component
export default function ContributionDetailPage() {
  const { uid } = useParams<{ uid: string }>();
  const router = useRouter();
  const [showReleaseDialog, setShowReleaseDialog] = useState(false);

  const { data: contribution, isPending, error } = useContribution(uid);
  const {
    data: coursesData,
    isPending: coursesPending,
    error: coursesError,
  } = useCourses(-1, 1, 500);
  const { mutate: approve, isPending: isApproving } =
    useApproveContribution(uid);
  const { mutate: reject, isPending: isRejecting } = useRejectContribution(uid);
  const { mutate: release, isPending: isReleasing } =
    useReleaseContribution(uid);

  // 取得課程內容資料（僅在有 course_id 時）
  const {
    data: courseContents,
    isPending: courseContentsPending,
    error: courseContentsError,
  } = useCourseContent(contribution?.course_id || 0);

  if (!uid) {
    return <ErrorComponent />;
  }

  const handleApprove = () =>
    approve(undefined, {
      onError: (err: any) => {
        const message = err?.message || "通過審核失敗，請稍後再試。";
        toast.error(`通過審核失敗：${message}`);
      },
      onSuccess: () => {
        toast.success("已通過審核");
      },
    });
  const handleReject = () =>
    reject(undefined, {
      onError: (err: any) => {
        const message = err?.message || "拒絕審核失敗，請稍後再試。";
        toast.error(`拒絕審核失敗：${message}`);
      },
      onSuccess: () => {
        toast.success("已拒絕該投稿");
      },
    });
  const handleReleaseClick = () => setShowReleaseDialog(true);
  const handleReleaseConfirm = () => {
    setShowReleaseDialog(false);
    release(undefined, {
      onError: (err: any) => {
        const message = err?.message || "上架失敗，請稍後再試。";
        toast.error(`上架失敗：${message}`);
      },
      onSuccess: () => {
        toast.success("課程已成功上架");
      },
    });
  };
  const handleReleaseCancel = () => setShowReleaseDialog(false);

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Loader />
        </div>
      </div>
    );
  }

  if (error || !contribution) {
    return <ErrorComponent />;
  }

  const embedUrl = getYouTubeEmbedUrl(contribution.course_pilot_yt_link);

  return (
    <div className="border-surface-2 bg-bg -m-4 min-h-screen border-l">
      {/* Header */}
      <div className="border-surface-2 bg-surface-1 border-b">
        <div className="mx-auto w-full px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* 第一行：返回按鈕和標題 */}
            <div className="flex items-center justify-between gap-4">
              <Button
                variant="outline"
                onClick={() => router.push("/dashboard/contributions")}
                className="flex-shrink-0 max-sm:px-3"
              >
                <ArrowLeft className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">返回列表</span>
              </Button>
              <h1 className="min-w-0 flex-1 text-xl font-semibold text-gray-900 sm:text-2xl dark:text-gray-100">
                投稿詳情
              </h1>
              <div className="flex-shrink-0">
                {getStatusBadge(contribution.status)}
              </div>
            </div>
            {/* 第二行：操作按鈕組 */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              {/* 契約相關按鈕 - 僅在 course_id 存在或有 valid_video_list 時顯示 */}
              {(contribution.course_id && courseContents) ||
              (contribution.google_drive_video_metadata as any)
                ?.valid_video_list ? (
                <ContractDropdownButton
                  contributorName={contribution.contributor_name}
                  contributorEmail={contribution.contributor_email}
                  contributorId=""
                  contributorAddress=""
                  contributorPhone=""
                  courseName={contribution.course_name}
                  courseContents={courseContents}
                  validVideoList={
                    (contribution.google_drive_video_metadata as any)
                      ?.valid_video_list
                  }
                  contributionUid={contribution.contribution_uid}
                  contractUnsignedPdfDownloadLink={
                    contribution.contract_unsigned_pdf_download_link
                  }
                  contractSignedPdfDownloadLink={
                    contribution.contract_signed_pdf_download_link
                  }
                />
              ) : null}

              {/* 狀態操作按鈕 */}
              {(contribution.status === "processing" ||
                contribution.status === "release_pending") && (
                <Button
                  onClick={handleReleaseClick}
                  className="flex-shrink-0 bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600"
                  disabled={isReleasing}
                >
                  {isReleasing ? (
                    <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Rocket className="mr-2 h-4 w-4" />
                  )}
                  上架
                </Button>
              )}
              {contribution.status === "pending" && (
                <>
                  <Button
                    onClick={handleReject}
                    className="flex-shrink-0 bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:text-white dark:hover:bg-red-600"
                    disabled={isApproving || isRejecting}
                  >
                    {isApproving || isRejecting ? (
                      <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="mr-2 h-4 w-4" />
                    )}
                    拒絕
                  </Button>
                  <Button
                    onClick={handleApprove}
                    className="flex-shrink-0 bg-green-600 text-white hover:bg-green-700 dark:bg-green-700 dark:text-white dark:hover:bg-green-600"
                    disabled={isApproving || isRejecting}
                  >
                    {isApproving || isRejecting ? (
                      <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle className="mr-2 h-4 w-4" />
                    )}
                    通過
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Release Confirmation Dialog */}
      <AlertDialog open={showReleaseDialog} onOpenChange={setShowReleaseDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認上架課程</AlertDialogTitle>
            <AlertDialogDescription>
              您確定要上架課程「{contribution?.course_name}」嗎？
              <br />
              此操作將使課程正式上線並對用戶開放。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={handleReleaseCancel}
              disabled={isReleasing}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReleaseConfirm}
              disabled={isReleasing}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isReleasing ? (
                <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Rocket className="mr-2 h-4 w-4" />
              )}
              確認上架
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Content */}
      <div className="mx-auto max-w-7xl p-0 sm:p-6">
        <div className="grid grid-cols-1 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
          {/* Basic Information */}
          <div className="xl:col-span-1">
            <BasicInfoCard contribution={contribution} />
          </div>
          {/* Video Preview */}
          {embedUrl && (
            <div className="xl:col-span-2">
              <VideoPreviewCard embedUrl={embedUrl} />
            </div>
          )}

          {/* Contributor Information */}
          <ContributorInfoCard contribution={contribution} />

          {/* Mailing Address Information */}
          <MailingAddressCard contribution={contribution} />

          {/* Course Tutors */}
          {contribution.course_tutor.length > 0 && (
            <TutorsCard tutors={contribution.course_tutor} />
          )}

          {/* AI Tools */}
          {contribution.use_ai_tool.length > 0 && (
            <AIToolsCard tools={contribution.use_ai_tool} />
          )}

          {/* Agreements */}
          <AgreementsCard contribution={contribution} />

          {/* Other Attributes */}
          <AttributesCard contribution={contribution} />

          {/* Resource Links */}
          {contribution.status === "approve" && (
            <ResourceLinksCard contribution={contribution} />
          )}
          {/* Valid Video List */}
          <div className="xl:col-span-3">
            <DriveValidVideoListCard contribution={contribution} />
          </div>

          {/* 課程相關內容 - 只有當 course_id 存在時才渲染 */}
          {contribution.course_id ? (
            <CourseRelatedContent contribution={contribution} />
          ) : null}

          {/* Coupons (raw) */}
          <div className="xl:col-span-3">
            <CouponsCard coupons={(contribution as any).coupons} />
          </div>
          {/* DebugCard */}
          <div className="xl:col-span-3">
            <DebugCard contribution={contribution} />
          </div>
        </div>
      </div>
    </div>
  );
}
