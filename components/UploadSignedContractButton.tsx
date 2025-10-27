"use client";
import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Download, Cloud } from "lucide-react";
import { useUploadContractPDF } from "@/hooks/useAPI";

interface UploadSignedContractButtonProps {
  contributionUid: string;
  contractSignedPdfDownloadLink?: string | null;
}

const UploadSignedContractButton: React.FC<UploadSignedContractButtonProps> = ({
  contributionUid,
  contractSignedPdfDownloadLink,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadContractPDF = useUploadContractPDF(contributionUid);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 檢查檔案類型
    if (file.type !== "application/pdf") {
      alert("請選擇 PDF 檔案");
      return;
    }

    // 檢查檔案大小 (10MB 限制)
    if (file.size > 10 * 1024 * 1024) {
      alert("檔案大小不能超過 10MB");
      return;
    }

    try {
      setIsUploading(true);

      await uploadContractPDF.mutateAsync({ file, type: "signed" });

      alert("已簽署契約 PDF 上傳成功！");

      // 清除檔案選擇
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("上傳已簽署契約 PDF 時發生錯誤:", error);
      alert(`上傳失敗：${error instanceof Error ? error.message : "未知錯誤"}`);
    } finally {
      setIsUploading(false);
    }
  };

  const downloadSignedPDF = () => {
    if (contractSignedPdfDownloadLink) {
      window.open(contractSignedPdfDownloadLink, "_blank");
    }
  };

  if (contractSignedPdfDownloadLink) {
    // 如果已有簽署契約，顯示下載和重新上傳選項
    return (
      <div className="flex gap-2">
        <Button
          onClick={downloadSignedPDF}
          className="bg-green-600 text-white hover:bg-green-700"
        >
          <Download className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">下載</span>
          已簽署契約
        </Button>
        <Button
          onClick={handleFileSelect}
          disabled={isUploading}
          variant="outline"
          className="border-green-600 text-green-600 hover:bg-green-50"
        >
          {isUploading ? (
            <>
              <Cloud className="mr-2 h-4 w-4 animate-pulse" />
              重新上傳中...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              重新上傳
            </>
          )}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    );
  }

  // 如果沒有簽署契約，顯示上傳按鈕
  return (
    <>
      <Button
        onClick={handleFileSelect}
        disabled={isUploading}
        className="bg-orange-600 text-white hover:bg-orange-700"
      >
        {isUploading ? (
          <>
            <Cloud className="mr-2 h-4 w-4 animate-pulse" />
            上傳中...
          </>
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">上傳</span>
            已簽署契約
          </>
        )}
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="hidden"
      />
    </>
  );
};

export default UploadSignedContractButton;
