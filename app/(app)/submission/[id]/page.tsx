"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { cn, handleRedirect } from "@/lib/utils";
import {
  Loader2,
  ListTodo,
  Files,
  User,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Send,
  RefreshCcw,
  ArrowRight,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import Loader from "@/components/Loader";
import EditableVideoList from "@/app/(app)/submission/[id]/EditableVideoList";
import BannerUploader from "@/app/(app)/submission/[id]/components/BannerUploader";
import useJWT from "@/hooks/useJWT";
import {
  useContribution,
  useContributionBond,
  useContributionBondMutate,
  useContributionSubmitFilesPreview,
  useContributionSubmitFiles,
  useUpdateContributionCourseInfo,
  useUpdateContributionMailingAddress,
  useContributionMailingAddress,
  type VideoInfo,
} from "@/hooks/useAPI";
import { useTwZipCode, cities, districts } from "use-tw-zipcode";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SubmitFilePage() {
  const params = useParams();
  const uid = params.id as string; // param folder name is [id]

  const {
    data: contributionData,
    isLoading: contributionLoading,
    error: contributionError,
  } = useContribution(uid);

  const {
    data: bondStatus,
    isLoading: bondLoading,
    refetch: refetchBond,
  } = useContributionBond(uid);

  const bondMutate = useContributionBondMutate(uid);

  const {
    mutate: previewMutate,
    data: previewData,
    isPending: isLoadingPreview,
  } = useContributionSubmitFilesPreview(uid);

  const {
    mutate: submitMutate,
    isPending: isSubmitting,
    isSuccess: submitSuccess,
  } = useContributionSubmitFiles(uid);

  const { mutate: updateCourseInfoMutate, isPending: isUpdatingMetadata } =
    useUpdateContributionCourseInfo(uid);

  const {
    mutate: updateMailingAddressMutate,
    isPending: isUpdatingMailingAddress,
  } = useUpdateContributionMailingAddress(uid);

  const { data: mailingAddressData, isLoading: mailingAddressLoading } =
    useContributionMailingAddress(uid);

  const { jwt } = useJWT();
  const isAuthenticated = !!jwt;

  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState<0 | 1 | 2 | 3>(0);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [uploadedConfirmed, setUploadedConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingMetadata, setEditingMetadata] = useState(false);
  const [editedVideos, setEditedVideos] = useState<VideoInfo[]>([]);

  // Mailing address state
  const [recipientName, setRecipientName] = useState("");
  const [address, setAddress] = useState("");

  // TW ZipCode hook
  const { city, district, zipCode, handleCityChange, handleDistrictChange } =
    useTwZipCode();

  // Initialize mailing address state when data is loaded
  useEffect(() => {
    if (mailingAddressData) {
      setRecipientName(mailingAddressData.recipient_name || "");
      setAddress(mailingAddressData.address || "");
    }
  }, [mailingAddressData]);

  const [isPostcodeHintOpen, setIsPostcodeHintOpen] = useState(false);

  // Determine if there are invalid videos in preview data
  const hasInvalidVideos = useMemo(() => {
    if (!previewData) return false;

    // Check if there are no valid videos
    if (
      typeof (previewData as any).valid_video_count === "number" &&
      (previewData as any).valid_video_count === 0
    ) {
      return true;
    }

    if (
      typeof (previewData as any).invalid_video_count === "number" &&
      (previewData as any).invalid_video_count > 0
    ) {
      return true;
    }

    const invalidList: any = (previewData as any).invalid_video_list;
    if (!invalidList) return false;

    const fileNotExistRaw = invalidList.file_not_exist ?? [];
    const metadataNotExistRaw = invalidList.metadata_not_exist ?? [];

    const fileNotExist = Array.isArray(fileNotExistRaw)
      ? fileNotExistRaw
      : Object.values(fileNotExistRaw);
    const metadataNotExist = Array.isArray(metadataNotExistRaw)
      ? metadataNotExistRaw
      : Object.values(metadataNotExistRaw);

    return fileNotExist.length > 0 || metadataNotExist.length > 0;
  }, [previewData]);

  // Function to redirect to login page on main site
  const handleLoginRedirect = () => {
    handleRedirect();
  };

  // Preview files action
  const handlePreview = useCallback(() => {
    setError(null);

    const payload = {};

    previewMutate(payload, {
      onError: (err: any) => {
        if (err instanceof Error) setError(err.message);
        else setError("Failed to load preview");
      },
    });
  }, [previewMutate]);

  // Determine overall loading state
  useEffect(() => {
    if (!contributionLoading && (!isAuthenticated || !bondLoading)) {
      setIsLoading(false);
    }
  }, [contributionLoading, bondLoading, isAuthenticated]);

  // Update step based on progress
  useEffect(() => {
    if (isAuthenticated && bondStatus?.uid && currentStep === 0) {
      // 帳號已綁定後，自動前往「收信與上傳」步驟
      setCurrentStep(1);
    }
  }, [isAuthenticated, bondStatus, currentStep]);

  // Auto load preview when entering step 2
  useEffect(() => {
    if (currentStep === 2 && !previewData && !isLoadingPreview) {
      handlePreview();
    }
  }, [currentStep, previewData, isLoadingPreview, handlePreview]);

  // Bond account action
  const handleBond = () => {
    bondMutate.mutate(undefined, {
      onSuccess: () => {
        refetchBond();
      },
      onError: () => setError("Failed to bond account"),
    });
  };

  // Initialize edited videos when preview data is loaded
  useEffect(() => {
    if (previewData && !editingMetadata) {
      const allVideos: VideoInfo[] = [];

      // Add valid videos
      if (previewData.valid_video_list) {
        const validVideos = previewData.valid_video_list.map((video: any) => ({
          video_order: video.video_order,
          file_name: video.file_name,
          video_title: video.video_title,
          summary: video.summary || "",
          video_description: video.video_description,
          video_thumbnail: video.video_thumbnail || "",
        }));
        allVideos.push(...validVideos);
      }

      // Add invalid videos (file_not_exist and metadata_not_exist)
      if (previewData.invalid_video_list) {
        const fileNotExistRaw =
          previewData.invalid_video_list.file_not_exist ?? [];
        const metadataNotExistRaw =
          previewData.invalid_video_list.metadata_not_exist ?? [];

        const fileNotExist = Array.isArray(fileNotExistRaw)
          ? fileNotExistRaw
          : Object.values(fileNotExistRaw);
        const metadataNotExist = Array.isArray(metadataNotExistRaw)
          ? metadataNotExistRaw
          : Object.values(metadataNotExistRaw);

        // Helper function to create video object with consistent structure
        const createVideoObject = (
          video: any,
          orderOffset: number,
        ): VideoInfo => ({
          video_order: video.video_order || orderOffset,
          file_name: video.file_name || video,
          video_title: video.video_title || "",
          summary: video.summary || "",
          video_description: video.video_description || "",
          video_thumbnail: video.video_thumbnail || "",
        });

        // Process file_not_exist videos
        fileNotExist.forEach((video: any, index: number) => {
          allVideos.push(
            createVideoObject(video, previewData.valid_video_count + index + 1),
          );
        });

        // Process metadata_not_exist videos
        metadataNotExist.forEach((video: any, index: number) => {
          allVideos.push(
            createVideoObject(
              video,
              previewData.valid_video_count + fileNotExist.length + index + 1,
            ),
          );
        });
      }

      setEditedVideos(allVideos);
    }
  }, [previewData, editingMetadata]);

  // Handle metadata editing
  const handleEditMetadata = () => {
    setEditingMetadata(true);
  };

  // Handle metadata update
  const handleUpdateMetadata = () => {
    setError(null);
    updateCourseInfoMutate(
      { video_list: editedVideos },
      {
        onSuccess: () => {
          previewMutate(
            {},
            {
              onError: (err: any) => {
                if (err instanceof Error) setError(err.message);
                else setError("Failed to load preview");
              },
            },
          );
          setEditingMetadata(false);
        },
        onError: (err: any) => {
          if (err instanceof Error) setError(err.message);
          else setError("Failed to update metadata");
        },
      },
    );
  };

  // Submit files action
  const handleSubmit = () => {
    if (!recipientName.trim() || !address.trim() || !zipCode.trim()) {
      setError("請填寫完整的郵寄地址資訊");
      return;
    }

    setError(null);

    // Submit mailing address first
    const mailingAddressData = {
      recipient_name: recipientName,
      address: `${city}${district}${address}`,
      postcode: parseInt(zipCode),
    };

    updateMailingAddressMutate(mailingAddressData, {
      onSuccess: () => {
        // After mailing address is submitted successfully, submit the contribution
        const submitData = {
          course_description: null,
        };
        submitMutate(submitData, {
          onError: (err: any) => {
            if (err instanceof Error) setError(err.message);
            else setError("Submission failed");
          },
        });
      },
      onError: (err: any) => {
        if (err instanceof Error) setError(err.message);
        else setError("Failed to submit mailing address");
      },
    });
  };

  // Loading state
  if (isLoading) {
    return <Loader />;
  }

  // Error state for contribution
  if (contributionError) {
    // 檢查是否為認證錯誤
    const isAuthError =
      contributionError.message?.includes("Not authenticated") ||
      contributionError.message?.includes("未認證") ||
      contributionError.message?.includes("認證");

    if (isAuthError) {
      return (
        <div className="flex items-center justify-center">
          <Card className="mx-auto max-w-2xl">
            <CardHeader>
              <CardTitle>登入 KMT Studio 帳號</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm leading-relaxed text-gray-700">
                <p className="text-left">
                  Hi！看來你需要先登入才能繼續操作。🙂 <br />
                  為了保護你的投稿資料安全，我們需要確認你的身份。
                </p>
                <p className="text-left">
                  在開始之前，為了方便我們後續管理課程及確認課程擁有者的資訊，需要你先登入
                  KMT Studio 帳號。 <br />
                </p>
                <div className="space-y-2">
                  <p>
                    準備好了嗎？點擊下方按鈕，使用
                    <strong> Google 帳號</strong> 一鍵登入 KMT Studio 帳號！
                  </p>
                </div>
              </div>
            </CardContent>
            <div className="border-surface-2 flex items-center justify-between gap-4 border-t p-6">
              <div>
                <p className="text-sm text-gray-600">
                  登入完成後，系統會自動跳轉回此頁面。
                </p>
              </div>
              <Button onClick={handleLoginRedirect}>
                註冊／登入
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </div>
          </Card>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <XCircle className="mx-auto mb-4 h-16 w-16 text-red-500" />
            <h2 className="mb-2 text-xl font-semibold">存取錯誤</h2>
            <p className="text-gray-600 dark:text-gray-400">
              {contributionError.message}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Rejected state
  if (contributionData?.status === "reject") {
    return (
      <div className="flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <XCircle className="mx-auto mb-4 h-16 w-16 text-red-500" />
            <h2 className="mb-2 text-xl font-semibold">投稿被拒絕</h2>
            <p className="text-gray-600 dark:text-gray-400">
              很抱歉，你的投稿已被拒絕。如有疑問，請與我們聯繫以取得更多資訊。
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Pending approval state
  if (contributionData?.status === "pending") {
    return (
      <div className="flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="mx-auto mb-4 h-16 w-16 text-yellow-500" />
            <h2 className="mb-2 text-xl font-semibold">待審核</h2>
            <p className="mb-4 text-gray-600 dark:text-gray-400">
              你的投稿尚未通過審核。請稍後重新整理此頁面，或來信{" "}
              <a
                href="mailto:support@kmt.studio"
                className="text-blue-600 underline"
              >
                support@kmt.studio
              </a>
            </p>
            <Button onClick={() => window.location.reload()}>
              重新整理頁面
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Processing state
  if (contributionData?.status === "process_pending") {
    return (
      <div className="flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <ListTodo className="mx-auto mb-4 h-16 w-16 text-blue-500" />
            <h2 className="mb-2 text-xl font-semibold">正在處理投稿</h2>
            <p className="text-gray-600 dark:text-gray-400">
              你的投稿正在處理中，完成後我們將透過 email 通知你。
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Submit success state
  if (submitSuccess) {
    return (
      <div className="flex items-center justify-center">
        <Card className="w-full max-w-2xl">
          <CardContent className="p-8 text-center">
            <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-500" />
            <h2 className="mb-4 text-2xl font-semibold text-green-700">
              全部完成！
            </h2>
            <p className="mb-6 leading-relaxed text-gray-700">
              我們正在處理你提交的檔案，完成後會透過 email
              通知你，在這個等候的時間，你可以先行填寫並回寄領據，方便我們處理你的款項！如果已經完成，也可以現在就來試玩看看我們的大平台！
            </p>
            <Button asChild>
              <a href="/" target="_blank" rel="noopener noreferrer">
                前往平台
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // --------------------
  // Stepper definition
  const steps = [
    { key: 0, label: "帳號綁定", icon: User },
    { key: 1, label: "上傳影片", icon: Files },
    { key: 2, label: "確認資料", icon: Files },
    { key: 3, label: "送出投稿", icon: Send },
  ];

  const Stepper = () => (
    <div className="mx-auto mb-6 w-full">
      <div className="flex items-center justify-center gap-2">
        {steps.map((step, idx) => {
          const status =
            idx < currentStep
              ? "completed"
              : idx === currentStep
                ? "current"
                : "upcoming";
          return (
            <div className="flex w-full flex-col gap-1" key={step.key}>
              <div
                className={cn(
                  "text-xs transition-all md:text-sm",
                  (status === "completed" || status === "upcoming") &&
                    "text-zinc-400 dark:text-zinc-500",
                  status === "current" &&
                    "font-medium text-slate-700 dark:text-slate-50",
                )}
              >
                {step.label}
              </div>
              <div
                className={cn(
                  "flex h-1 w-full items-center gap-2 rounded-full transition-all",
                  (status === "completed" || status === "upcoming") &&
                    "bg-zinc-200 dark:bg-zinc-700",
                  status === "current" && "bg-slate-500 dark:bg-slate-50",
                )}
              />
            </div>
          );
        })}
      </div>
    </div>
  );

  // Main render (Stepper flow)
  return (
    <div>
      <div className="container mx-auto max-w-4xl px-4 pb-8">
        <h1 className="mb-8 text-center text-3xl font-bold">
          KMT Talks 投稿平台
        </h1>
        <Stepper />
        {/* Error display */}
        {error && (
          <Alert>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {currentStep === 0 && (
          <Card className="mx-auto">
            <CardHeader>
              <CardTitle>
                {isAuthenticated ? "帳號綁定" : "登入 KMT Studio 帳號"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm leading-relaxed text-gray-700">
                <p className="text-left">
                  Hi！恭喜你的課程已通過審核！🎉 <br />
                  接下來，我們將與你合作完成課程檔案的上傳流程。
                </p>
                <p className="text-left">
                  在開始上傳之前，為了方便我們後續管理課程及確認課程擁有者的資訊，需要你先登入，並將本次投稿綁定到你的
                  KMT Studio 帳號。 <br />
                </p>
                {!isAuthenticated ? (
                  <div className="space-y-2">
                    <p>
                      準備好了嗎？點擊下方按鈕，使用
                      <strong> Google 帳號</strong> 一鍵登入 KMT Studio
                      帳號並完成帳號綁定！
                    </p>
                  </div>
                ) : !bondStatus?.uid ? (
                  <p>
                    <strong>請先完成「帳號綁定」</strong>：只要點擊下方
                    <span className="font-semibold">「綁定帳號」</span>
                    按鈕就可以囉！
                    <br />
                    綁定後，這個投稿就會專屬於你的帳號，讓後續流程更順利。
                  </p>
                ) : (
                  <p>
                    <strong>✅ 帳號已綁定！</strong>{" "}
                    可按「檔案預覽」進入下一步。
                  </p>
                )}
              </div>
            </CardContent>
            <div className="border-surface-2 flex items-center justify-between gap-4 border-t p-6">
              <div>
                {!isAuthenticated && (
                  <p className="text-sm text-gray-600">
                    登入完成後，系統會自動跳轉回此頁面。
                  </p>
                )}
              </div>
              {isAuthenticated && bondStatus?.uid ? (
                <>
                  <User className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="font-semibold">帳號已綁定</p>
                    <p className="text-sm text-gray-600">
                      UID: {bondStatus.uid}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  {!isAuthenticated ? (
                    <Button onClick={handleLoginRedirect}>
                      註冊／登入
                      <ArrowRight className="ml-2 size-4" />
                    </Button>
                  ) : (
                    <Button onClick={handleBond}>
                      綁定帳號 <ArrowRight className="ml-2 size-4" />
                    </Button>
                  )}
                </>
              )}
            </div>
          </Card>
        )}

        {currentStep === 1 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>上傳影片</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none">
                    <p>嗨，請查閱並按照以下步驟操作：</p>
                    <ol>
                      <li>
                        將課程影片上傳至{" "}
                        <a
                          href={
                            contributionData?.google_drive_link ??
                            `https://drive.google.com/drive/folders/${contributionData?.google_drive_folder_id ?? ""}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          投稿資料夾
                        </a>
                        。
                        <ul>
                          <li>
                            目前僅支援 <code>MP4</code> 格式檔案，建議編碼格式為{" "}
                            <code>H.264</code> 或 <code>H.265</code>。
                          </li>
                          <li>
                            為了方便接下來的流程，我們建議先將影片按順序命名好後再上傳。
                          </li>
                          <li>
                            影片命名時可使用「01_Python_入門.mp4」、「02_Python_環境介紹.mp4」等格式。
                          </li>
                        </ul>
                      </li>
                      <li>上傳完成後，請勾選下方確認框，並按「下一步」。</li>
                    </ol>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <Checkbox
                      id="uploaded-confirm"
                      checked={uploadedConfirmed}
                      onCheckedChange={(val) =>
                        setUploadedConfirmed(val === true)
                      }
                    />
                    <Label htmlFor="uploaded-confirm" className="text-sm">
                      我已將影片上傳至專屬資料夾
                    </Label>
                  </div>
                  <div className="flex flex-col gap-2 md:flex-row">
                    <Button asChild variant="outline" className="w-full">
                      <a
                        href={
                          contributionData?.google_drive_link ??
                          `https://drive.google.com/drive/folders/${contributionData?.google_drive_folder_id ?? ""}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        前往 Google Drive 投稿資料夾
                      </a>
                    </Button>
                    <Button
                      className="w-full"
                      variant="default"
                      onClick={() => setCurrentStep(2)}
                      disabled={!uploadedConfirmed}
                    >
                      下一步
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        {Number(currentStep) === 2 ? (
          <Card className="mb-6">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
              <CardTitle>
                {editingMetadata ? "編輯中繼資料" : "確認資料"}
              </CardTitle>
              <div className="flex items-center gap-2">
                {!editingMetadata && (
                  <Button
                    onClick={handlePreview}
                    disabled={isLoadingPreview || isUpdatingMetadata}
                    variant="outline"
                  >
                    {isLoadingPreview ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCcw className="mr-2 h-4 w-4" />
                    )}
                    重新截取資料
                  </Button>
                )}
                <Button
                  onClick={
                    editingMetadata ? handleUpdateMetadata : handleEditMetadata
                  }
                  disabled={isUpdatingMetadata || isLoadingPreview}
                >
                  {isUpdatingMetadata ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {editingMetadata ? "完成" : "編輯"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none">
                <p>請按照以下步驟確認影片資料正確：</p>
                <ol>
                  <li>檢查影片標題，描述是否正確。</li>
                  <li>若不正確，可以透過右上角「編輯」按鈕修改。</li>
                  <li>完成修改後，請再次確認影片內容是否正確。</li>
                  <li>
                    勾選下方「我已確認上方預覽結果皆正確」，並按「下一步」
                  </li>
                </ol>
              </div>
              {isLoadingPreview && !previewData && <Loader />}

              <div className="mb-4 flex items-center gap-2">
                {previewData?.valid_video_count > 0 ? (
                  <Badge variant="outline">
                    有效影片：{previewData?.valid_video_count}
                  </Badge>
                ) : null}
                {previewData?.invalid_video_count &&
                previewData.invalid_video_count > 0 ? (
                  <Badge variant="destructive">
                    無效影片：{previewData?.invalid_video_count}
                  </Badge>
                ) : null}
              </div>
              {previewData?.valid_video_count !== undefined && (
                <div className="space-y-4">
                  {editingMetadata ? (
                    <EditableVideoList
                      videos={editedVideos}
                      onChange={setEditedVideos}
                      contributionUid={uid}
                    />
                  ) : (
                    <div className="space-y-4">
                      {(previewData.valid_video_list || []).map(
                        (video: any) => (
                          <Card key={video.video_order} className="rounded-lg">
                            <CardContent className="flex p-4">
                              <div className="w-full">
                                <Badge className="mb-2">
                                  #{video.video_order}
                                </Badge>
                                <h4 className="font-semibold">
                                  {video.video_title}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {video.file_name}
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                  {video.video_description}
                                </p>
                              </div>

                              <img
                                src={video.video_thumbnail || "/images/course-placeholder.png"}
                                alt={video.video_title}
                                className="border-surface-2 mt-2 aspect-video w-40 rounded border object-cover"
                                onError={(e) => {
                                  const t = e.currentTarget as HTMLImageElement;
                                  t.onerror = null;
                                  t.src = "/images/course-placeholder.png";
                                }}
                              />
                            </CardContent>
                          </Card>
                        ),
                      )}
                    </div>
                  )}

                  {/* Invalid videos - only show error message when not editing */}
                  {!editingMetadata &&
                    (previewData.invalid_video_list ||
                      previewData.valid_video_count === 0) &&
                    (() => {
                      const fileNotExistRaw =
                        previewData.invalid_video_list.file_not_exist ?? [];
                      const metadataNotExistRaw =
                        previewData.invalid_video_list.metadata_not_exist ?? [];

                      const fileNotExist = Array.isArray(fileNotExistRaw)
                        ? fileNotExistRaw
                        : Object.values(fileNotExistRaw);
                      const metadataNotExist = Array.isArray(
                        metadataNotExistRaw,
                      )
                        ? metadataNotExistRaw
                        : Object.values(metadataNotExistRaw);

                      if (
                        fileNotExist.length === 0 &&
                        metadataNotExist.length === 0 &&
                        previewData.valid_video_count > 0
                      ) {
                        return null;
                      }

                      return (
                        <div className="relative my-2 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-500/25 dark:text-red-200">
                          <AlertTriangle className="absolute top-4 right-4 size-8 animate-pulse" />
                          <div className="mb-2 text-lg font-semibold dark:text-red-50">
                            <strong>發現錯誤</strong>
                          </div>

                          <div>
                            影片無效或缺少中繼資料，請在右上角點選
                            <span className="font-semibold">「編輯」</span>
                            來修正。 <br />
                            或於{" "}
                            <a
                              href={
                                contributionData?.google_drive_link ??
                                `https://drive.google.com/drive/folders/${contributionData?.google_drive_folder_id ?? ""}`
                              }
                              target="_blank"
                              className="underline"
                              rel="noopener noreferrer"
                            >
                              Google Drive 投稿資料夾
                            </a>{" "}
                            修正後再次點選上方
                            <span className="font-semibold">
                              「重新截取資料」
                            </span>
                            。
                          </div>

                          <div className="prose prose-sm prose-red dark:prose-invert mt-4 w-full border-t pt-4">
                            {previewData.valid_video_count === 0 && (
                              <div>
                                投稿資料中找不到任何影片，請於{" "}
                                <a
                                  href={
                                    contributionData?.google_drive_link ??
                                    `https://drive.google.com/drive/folders/${contributionData?.google_drive_folder_id ?? ""}`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Google Drive 投稿資料夾
                                </a>{" "}
                                上傳後再次點選上方「重新截取資料」。
                              </div>
                            )}
                            {fileNotExist.length > 0 && (
                              <div>
                                <strong>找不到檔案：</strong>
                                <ul className="list-inside list-disc">
                                  {fileNotExist.map(
                                    (file: any, index: number) => (
                                      <li key={index}>
                                        {typeof file === "string"
                                          ? file
                                          : (file.file_name ??
                                            JSON.stringify(file))}
                                      </li>
                                    ),
                                  )}
                                </ul>
                              </div>
                            )}
                            {metadataNotExist.length > 0 && (
                              <div>
                                <strong>缺少中繼資料：</strong>
                                <ul className="list-inside list-disc">
                                  {metadataNotExist.map(
                                    (file: any, index: number) => (
                                      <li key={index}>
                                        {file.file_name ?? String(file)}
                                      </li>
                                    ),
                                  )}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                </div>
              )}
            </CardContent>
          </Card>
        ) : null}

        {Number(currentStep) === 2 && previewData && (
          <>
            {/* Confirmation checkbox - only show when not editing */}
            {!editingMetadata && (
              <div className="mb-2 flex items-center justify-center gap-2">
                <Checkbox
                  id="confirm-preview"
                  checked={isConfirmed}
                  onCheckedChange={(val) => setIsConfirmed(val === true)}
                  disabled={hasInvalidVideos}
                />
                <Label htmlFor="confirm-preview" className="text-sm">
                  我已確認上方預覽結果皆正確
                </Label>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-col gap-2 md:flex-row">
              <Button
                className="w-full"
                variant="outline"
                onClick={() => setCurrentStep(1)}
              >
                上一步
              </Button>
              <Button
                className="w-full"
                variant="default"
                onClick={() => setCurrentStep(3)}
                disabled={!isConfirmed || editingMetadata}
              >
                下一步
              </Button>
            </div>
          </>
        )}
        {currentStep === 3 && (
          <div className="space-y-6">
            {/* Submission Form */}
            <Card className="mx-auto">
              <CardHeader>
                <CardTitle>郵寄地址資訊</CardTitle>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  我們會透過回郵信封寄送領據和契約等文件給您，需要您的地址資訊，收到後簽名並投入郵筒即可。
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Mailing Address Section */}
                <div className="">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="recipient-name">收件人姓名（必填）</Label>
                      <Input
                        id="recipient-name"
                        value={recipientName || ""}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="請輸入真實姓名"
                        required
                      />
                    </div>

                    <Label htmlFor="address">地址（必填）</Label>
                    <div className="flex flex-col gap-4 md:flex-row">
                      <div className="w-full">
                        <Select value={city} onValueChange={handleCityChange}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="請選擇城市" />
                          </SelectTrigger>
                          <SelectContent>
                            {cities.map((city, i) => {
                              return (
                                <SelectItem key={i} value={city}>
                                  {city}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="w-full">
                        <Select
                          value={district}
                          onValueChange={handleDistrictChange}
                          disabled={!city}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="請選擇區域" />
                          </SelectTrigger>
                          <SelectContent>
                            {city &&
                              Object.keys(districts).includes(city) &&
                              districts[city].map((district, i) => {
                                return (
                                  <SelectItem key={i} value={district}>
                                    {district}
                                  </SelectItem>
                                );
                              })}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Input
                      id="address"
                      value={address || ""}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="請輸入後續地址"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <Alert>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
            {/* Course Banner Upload Section */}

            <BannerUploader
              contributionUid={uid}
              title="課程橫幅"
              description="為你的課程上傳一個吸引人的橫幅圖片，這將在課程頁面上顯示。"
            />

            <div className="flex flex-col gap-2 md:flex-row">
              <Button
                className="w-full"
                variant="outline"
                onClick={() => setCurrentStep(2)}
              >
                上一步
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={
                  isSubmitting || !recipientName.trim() || !address.trim()
                }
                className="w-full"
              >
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isSubmitting ? "送出中..." : "送出"}
              </Button>
            </div>
          </div>
        )}

        <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
          若需要協助或遇到任何問題，請來信{" "}
          <a
            href="mailto:support@kmt.studio"
            className="text-blue-600 underline"
          >
            support@kmt.studio
          </a>
        </p>
      </div>
    </div>
  );
}
