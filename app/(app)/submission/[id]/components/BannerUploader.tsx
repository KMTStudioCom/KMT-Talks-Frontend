"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ImageIcon, Upload, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useUploadCourseBanner } from "@/hooks/useAPI";
import { toast } from "sonner";

interface BannerUploaderProps {
  contributionUid: string;
  title: string;
  description?: string;
  onUploadSuccess?: (data: any) => void;
}

export default function BannerUploader({
  contributionUid,
  title,
  description,
  onUploadSuccess,
}: BannerUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<any>(null);

  const uploadMutation = useUploadCourseBanner(contributionUid);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadError("檔案大小不能超過 10MB");
      return;
    }

    setUploadError(null);
    setUploadSuccess(null);

    uploadMutation.mutate(file, {
      onSuccess: (data) => {
        setUploadSuccess(data);
        onUploadSuccess?.(data);
        toast.success("成功上傳課程橫幅");
        // Clear the file input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      },
      onError: (error) => {
        setUploadError(error.message);
        toast.error(`上傳失敗: ${error.message}`);
      },
    });
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <ImageIcon className="h-5 w-5" />
          {title}
        </CardTitle>
        {description && (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {description}
          </p>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {uploadError && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription>{uploadError}</AlertDescription>
          </Alert>
        )}

        {uploadSuccess && (
          <Alert className="border-green-200 bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                <div>上傳成功！</div>
                <div className="text-xs">
                  檔案大小: {(uploadSuccess.data.file_size / 1024).toFixed(1)}{" "}
                  KB
                </div>
                <div className="text-xs">
                  檔名: {uploadSuccess.data.filename}
                </div>
                {uploadSuccess.data.gdrive_view_link && (
                  <div className="text-xs">
                    <a
                      href={uploadSuccess.data.gdrive_view_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      在 Google Drive 中查看
                    </a>
                  </div>
                )}
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-1 text-xs text-gray-500">
          <div>• 建議尺寸：1920x1080</div>
          <div>• 如未上傳橫幅，系統將自動產生圖片</div>
        </div>
        <Button
          onClick={handleUploadClick}
          disabled={uploadMutation.isPending}
          variant="outline"
          className="w-full"
        >
          {uploadMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              上傳中...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              選擇橫幅圖片
            </>
          )}
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />
      </CardContent>
    </Card>
  );
}
