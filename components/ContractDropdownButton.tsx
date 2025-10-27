"use client";
import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Download,
  Upload,
  Cloud,
  Loader,
  ChevronDown,
  FileText,
  Edit,
  RefreshCw,
} from "lucide-react";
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

interface ContractDropdownButtonProps {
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
  contractSignedPdfDownloadLink?: string | null;
}

const ContractDropdownButton: React.FC<ContractDropdownButtonProps> = ({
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
  contractSignedPdfDownloadLink,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

      // 先觸發自動下載
      const fileName = `視聽著作非專屬授權契約書_${courseName}_${contributorName}_${
        new Date().toISOString().split("T")[0]
      }.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setIsGenerating(false);
      setIsUploading(true);

      // 創建 File 物件用於上傳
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

  const downloadUnsignedPDF = () => {
    if (contractUnsignedPdfDownloadLink) {
      window.open(contractUnsignedPdfDownloadLink, "_blank");
    }
    setPopoverOpen(false);
  };

  const downloadSignedPDF = () => {
    if (contractSignedPdfDownloadLink) {
      window.open(contractSignedPdfDownloadLink, "_blank");
    }
    setPopoverOpen(false);
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
    setPopoverOpen(false);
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

  const handleConfirmContract = (contractInfo: ContractInfo) => {
    generateAndUploadPDF(contractInfo);
  };

  const handleGenerateContract = () => {
    setDialogOpen(true);
    setPopoverOpen(false);
  };

  const isProcessing = isGenerating || isUploading;

  const menuItems = [
    // 未簽署契約操作
    !contractUnsignedPdfDownloadLink && {
      label: "產生契約PDF",
      icon: <Edit className="h-4 w-4" />,
      onClick: handleGenerateContract,
      variant: "default" as const,
    },
    contractUnsignedPdfDownloadLink && {
      label: "下載契約PDF",
      icon: <Download className="h-4 w-4" />,
      onClick: downloadUnsignedPDF,
      variant: "outline" as const,
    },
    contractUnsignedPdfDownloadLink && {
      label: "重新產生契約PDF",
      icon: <RefreshCw className="h-4 w-4" />,
      onClick: handleGenerateContract,
      variant: "outline" as const,
    },

    // 已簽署契約操作
    contractSignedPdfDownloadLink && {
      label: "下載已簽署契約",
      icon: <FileText className="h-4 w-4" />,
      onClick: downloadSignedPDF,
      variant: "outline" as const,
    },
    {
      label: contractSignedPdfDownloadLink
        ? "重新上傳已簽署契約"
        : "上傳已簽署契約",
      icon: isUploading ? (
        <Loader className="h-4 w-4 animate-spin" />
      ) : (
        <Upload className="h-4 w-4" />
      ),
      onClick: handleFileSelect,
      variant: contractSignedPdfDownloadLink
        ? ("outline" as const)
        : ("default" as const),
      disabled: isUploading,
    },
  ].filter(Boolean) as Array<{
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    variant: "default" | "outline";
    disabled?: boolean;
  }>;

  return (
    <>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            disabled={isProcessing}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <FileText className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">契約</span>
            操作
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 rounded-2xl p-2">
          <div className="space-y-1">
            {menuItems.map((item, index) => (
              <Button
                key={index}
                variant={item.variant}
                className="w-full justify-start"
                onClick={item.onClick}
                disabled={item.disabled}
              >
                {item.icon}
                <span className="ml-2">{item.label}</span>
              </Button>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      <ContractInfoDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onConfirm={handleConfirmContract}
        isGenerating={isProcessing}
      />
    </>
  );
};

export default ContractDropdownButton;
