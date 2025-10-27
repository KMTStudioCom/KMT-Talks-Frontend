"use client";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Loader } from "lucide-react";

interface ContractInfo {
  authorizationFee: string;
  paymentDays: number;
  deliveryDays: number;
}

interface ContractInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (contractInfo: ContractInfo) => void;
  isGenerating: boolean;
}

const ContractInfoDialog: React.FC<ContractInfoDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
  isGenerating,
}) => {
  const [contractInfo, setContractInfo] = useState<ContractInfo>({
    authorizationFee: "",
    paymentDays: 14,
    deliveryDays: 14,
  });

  const [errors, setErrors] = useState<{
    authorizationFee?: string;
    paymentDays?: string;
    deliveryDays?: string;
  }>({});

  const validateForm = () => {
    const newErrors: {
      authorizationFee?: string;
      paymentDays?: string;
      deliveryDays?: string;
    } = {};

    if (!contractInfo.authorizationFee.trim()) {
      newErrors.authorizationFee = "請輸入授權費用";
    } else if (isNaN(Number(contractInfo.authorizationFee))) {
      newErrors.authorizationFee = "請輸入有效的數字";
    }

    if (contractInfo.paymentDays <= 0) {
      newErrors.paymentDays = "付款天數必須大於 0";
    }

    if (contractInfo.deliveryDays <= 0) {
      newErrors.deliveryDays = "交付天數必須大於 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirm = () => {
    if (validateForm()) {
      onConfirm(contractInfo);
    }
  };

  const handleInputChange = (
    field: keyof ContractInfo,
    value: string | number,
  ) => {
    setContractInfo((prev) => ({
      ...prev,
      [field]: value,
    }));

    // 清除對應的錯誤訊息
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({
        ...prev,
        [field as keyof typeof errors]: undefined,
      }));
    }
  };

  const resetForm = () => {
    setContractInfo({
      authorizationFee: "",
      paymentDays: 14,
      deliveryDays: 14,
    });
    setErrors({});
  };

  React.useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>契約資訊設定</DialogTitle>
          <DialogDescription>請填入下載契約所需的相關資訊。</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* 授權費用 */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="authorizationFee" className="text-right">
              <span className="text-red-500">*</span> 授權費用
            </Label>
            <div className="col-span-3">
              <div className="flex items-center space-x-2">
                <span className="shrink-0 text-sm text-gray-500">新台幣</span>
                <Input
                  id="authorizationFee"
                  type="text"
                  placeholder="請輸入金額"
                  value={contractInfo.authorizationFee}
                  onChange={(e) =>
                    handleInputChange("authorizationFee", e.target.value)
                  }
                  className={errors.authorizationFee ? "border-red-500" : ""}
                />
                <span className="shrink-0 text-sm text-gray-500">元整</span>
              </div>
              {errors.authorizationFee && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.authorizationFee}
                </p>
              )}
            </div>
          </div>

          {/* 付款天數 */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="paymentDays" className="text-right">
              付款天數
            </Label>
            <div className="col-span-3">
              <div className="flex items-center space-x-2">
                <Input
                  id="paymentDays"
                  type="number"
                  min="1"
                  value={contractInfo.paymentDays}
                  onChange={(e) =>
                    handleInputChange(
                      "paymentDays",
                      parseInt(e.target.value) || 0,
                    )
                  }
                  className={errors.paymentDays ? "border-red-500" : ""}
                />
                <span className="shrink-0 text-sm text-gray-500">個工作日</span>
              </div>
              {errors.paymentDays && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.paymentDays}
                </p>
              )}
            </div>
          </div>

          {/* 交付天數 */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="deliveryDays" className="text-right">
              交付天數
            </Label>
            <div className="col-span-3">
              <div className="flex items-center space-x-2">
                <Input
                  id="deliveryDays"
                  type="number"
                  min="1"
                  value={contractInfo.deliveryDays}
                  onChange={(e) =>
                    handleInputChange(
                      "deliveryDays",
                      parseInt(e.target.value) || 0,
                    )
                  }
                  className={errors.deliveryDays ? "border-red-500" : ""}
                />
                <span className="text-sm text-gray-500">日</span>
              </div>
              {errors.deliveryDays && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.deliveryDays}
                </p>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isGenerating}
          >
            取消
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isGenerating}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {isGenerating ? (
              <>
                <Loader className="mr-2 h-4 w-4 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                確認並下載
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ContractInfoDialog;
