"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader, Upload, Cloud } from "lucide-react";
import { pdf } from "@react-pdf/renderer";
import ContractPDF from "./ContractPDF";
import ContractInfoDialog from "./ContractInfoDialog";
import { CourseContent, useUploadContractPDF } from "@/hooks/useAPI";

interface ContractInfo {
  authorizationFee: string;
  paymentDays: number;
  deliveryDays: number;
}

type DriveVideoItem = {
  file_id: string;
  file_name: string;
  video_order: number;
  video_title: string;
  duration_second: number;
  video_thumbnail: string;
  video_description: string;
};

interface DownloadContractButtonProps {
  contributorName: string;
  contributorEmail: string;
  contributorId: string;
  contributorAddress: string;
  contributorPhone: string;
  courseName: string;
  courseContents?: CourseContent[];
  validVideoList?: DriveVideoItem[];
  contributionUid: string;
  contractUnsignedPdfDownloadLink?: string | null;
}

const DownloadContractButton: React.FC<DownloadContractButtonProps> = ({
  contributorName,
  contributorEmail,
  contributorId,
  contributorAddress,
  contributorPhone,
  courseName,
  courseContents,
  validVideoList,
  contributionUid,
  contractUnsignedPdfDownloadLink,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const uploadContractPDF = useUploadContractPDF(contributionUid);

  const generateAndUploadPDF = async (contractInfo: ContractInfo) => {
    try {
      setIsGenerating(true);

      // 準備契約數據
      const contractDate =
        new Date()
          .toLocaleDateString("zh-TW", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          })
          .replace(/\//g, "年")
          .replace(/年(\d{2})年/, "年$1月") + "日";

      // 生成 PDF
      const pdfDoc = (
        <ContractPDF
          contributorName={contributorName}
          contributorEmail={contributorEmail}
          contributorId={contributorId}
          contributorAddress={contributorAddress}
          contributorPhone={contributorPhone}
          courseContents={courseContents}
          validVideoList={validVideoList}
          contractDate={contractDate}
          authorizationFee={contractInfo.authorizationFee}
          paymentDays={contractInfo.paymentDays}
          deliveryDays={contractInfo.deliveryDays}
        />
      );

      // 將 PDF 轉換為 blob
      const blob = await pdf(pdfDoc).toBlob();

      setIsGenerating(false);
      setIsUploading(true);

      // 創建 File 物件用於上傳
      const fileName = `視聽著作非專屬授權契約書_${courseName}_${contributorName}_${new Date().toISOString().split("T")[0]}.pdf`;
      const file = new File([blob], fileName, { type: "application/pdf" });

      // 上傳到 Google Drive
      await uploadContractPDF.mutateAsync({ file, type: "unsigned" });

      alert("契約 PDF 已成功生成並上傳至 Google Drive！");
    } catch (error) {
      console.error("生成或上傳 PDF 時發生錯誤:", error);
      alert(
        `生成或上傳 PDF 時發生錯誤：${error instanceof Error ? error.message : "未知錯誤"}`,
      );
    } finally {
      setIsGenerating(false);
      setIsUploading(false);
      setDialogOpen(false);
    }
  };

  const downloadExistingPDF = () => {
    if (contractUnsignedPdfDownloadLink) {
      window.open(contractUnsignedPdfDownloadLink, "_blank");
    }
  };

  const handleOpenDialog = () => {
    setDialogOpen(true);
  };

  const handleConfirmContract = (contractInfo: ContractInfo) => {
    generateAndUploadPDF(contractInfo);
  };

  const handleButtonClick = () => {
    if (contractUnsignedPdfDownloadLink) {
      // 如果已存在契約連結，直接下載
      downloadExistingPDF();
    } else {
      // 如果不存在，開啟對話框生成並上傳
      setDialogOpen(true);
    }
  };

  const isProcessing = isGenerating || isUploading;

  return (
    <>
      <Button
        onClick={handleButtonClick}
        disabled={isProcessing}
        className="bg-indigo-600 text-white hover:bg-indigo-700"
      >
        {isGenerating ? (
          <>
            <Loader className="mr-2 h-4 w-4 animate-spin" />
            生成中...
          </>
        ) : isUploading ? (
          <>
            <Cloud className="mr-2 h-4 w-4 animate-pulse" />
            上傳中...
          </>
        ) : contractUnsignedPdfDownloadLink ? (
          <>
            <Download className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">下載</span>
            契約
            <span className="hidden sm:inline">PDF</span>
          </>
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" />
            產生契約
            <span className="hidden sm:inline">PDF</span>
          </>
        )}
      </Button>

      <ContractInfoDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onConfirm={handleConfirmContract}
        isGenerating={isProcessing}
      />
    </>
  );
};

export default DownloadContractButton;
