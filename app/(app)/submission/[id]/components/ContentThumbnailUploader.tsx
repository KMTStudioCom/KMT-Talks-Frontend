"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { FileImage, Upload, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useUploadContentThumbnail } from "@/hooks/useAPI";
import { toast } from "sonner";

interface ContentThumbnailUploaderProps {
  contributionUid: string;
  contentName: string;
  onUploadSuccess?: (data: any) => void;
}

export default function ContentThumbnailUploader({
  contributionUid,
  contentName,
  onUploadSuccess,
}: ContentThumbnailUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<any>(null);

  const uploadMutation = useUploadContentThumbnail(contributionUid);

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

    uploadMutation.mutate(
      { file, content_name: contentName },
      {
        onSuccess: (data) => {
          setUploadSuccess(data);
          onUploadSuccess?.(data);
          toast.success(`成功上傳 ${contentName} 的縮圖`);
          // Clear the file input
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        },
        onError: (error) => {
          setUploadError(error.message);
          toast.error(`上傳失敗: ${error.message}`);
        },
      },
    );
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <CardContent className="w-full p-0 pb-0">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <FileImage className="h-4 w-4" />
          <Label className="text-sm font-medium">
            {contentName} - 縮圖上傳
          </Label>
        </div>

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
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-1 text-xs text-gray-500">
          <div>• 建議尺寸：1920x1080</div>
          <div>• 如未上傳縮圖，系統將自動產生圖片</div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={handleUploadClick}
            disabled={uploadMutation.isPending}
            variant="outline"
            size="sm"
            className="w-full rounded-sm"
          >
            {uploadMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                上傳中...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                選擇縮圖檔案
              </>
            )}
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
    </CardContent>
  );
}
