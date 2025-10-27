"use client";
import {
  useCoupons,
  useSearchCoupons,
  useCreateCoupon,
  useUpdateCoupon,
  useDisableCoupon,
  CouponData,
  CouponType,
  CouponCreateData,
  CouponUpdateData,
} from "@/hooks/useAPI";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Pagination from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import {
  Pencil,
  Trash2,
  Plus,
  TicketSlash,
  Infinity as InfinityIcon,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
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
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import CourseSelector from "@/components/dashboard/CourseSelector";

const PAGE_SIZE = 25;

// Define base fields reusable for both create and update
const couponBaseFields = {
  name: z.string().min(1, "名稱為必填"),
  description: z.string().optional().nullable(),
  coupon_type: z.nativeEnum(CouponType, { required_error: "類型為必選" }),
  amount: z.coerce.number().int().positive().optional().nullable(),
  percentage: z.coerce.number().int().min(1).max(100).optional().nullable(),
  valid_from: z.date({ required_error: "起始日期為必填" }),
  valid_until: z.date({ required_error: "結束日期為必填" }),
  max_usage: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? -1 : val),
    z.coerce
      .number()
      .int()
      .refine((val) => val === -1 || val > 0, {
        message: "必須是 -1 (代表無限) 或正整數",
      })
      .optional()
      .nullable(),
  ),
  per_user_limit: z.coerce.number().int().positive().optional().nullable(),
  target_course: z.coerce.number().int().positive().optional().nullable(),
  is_active: z.boolean().default(true),
};

// Define reusable refinement logic
const couponRefinements = (schema: z.ZodObject<any, any, any>) =>
  schema
    .refine(
      (data) => {
        if (data.coupon_type === CouponType.FIXED) {
          // Ensure amount is a positive number for FIXED type
          return (
            data.amount !== null && data.amount !== undefined && data.amount > 0
          );
        }
        return true;
      },
      {
        message: "固定金額類型必須填寫有效的金額",
        path: ["amount"],
      },
    )
    .refine(
      (data) => {
        if (data.coupon_type === CouponType.PERCENTAGE) {
          // Ensure percentage is between 1 and 100 for PERCENTAGE type
          return (
            data.percentage !== null &&
            data.percentage !== undefined &&
            data.percentage > 0 &&
            data.percentage <= 100
          );
        }
        return true;
      },
      {
        message: "百分比類型必須填寫 1 到 100 之間的百分比",
        path: ["percentage"],
      },
    )
    .refine(
      (data) => {
        if (data.coupon_type === CouponType.FULL_ORDER) {
          // For full order, both amount and percentage must be empty
          return (
            (data.amount === null || data.amount === undefined) &&
            (data.percentage === null || data.percentage === undefined)
          );
        }
        return true;
      },
      {
        message: "全單免費類型不需要填寫金額或百分比",
        path: ["coupon_type"],
      },
    )
    .refine(
      // Ensure valid_until is not before valid_from, handling potentially unset dates during validation
      (data) =>
        !data.valid_from ||
        !data.valid_until ||
        data.valid_until >= data.valid_from,
      {
        message: "結束日期必須晚於或等於起始日期",
        path: ["valid_until"],
      },
    );

// Define update schema using base fields and refinements
const updateCouponSchema = couponRefinements(z.object(couponBaseFields));

// Define create schema by extending base fields and adding coupon_code, then applying refinements
const createCouponSchema = couponRefinements(
  z.object({
    ...couponBaseFields,
    coupon_code: z
      .string()
      .min(3, "代碼至少需要 3 個字元")
      .max(50, "代碼最多 50 個字元")
      .regex(/^[A-Z0-9_]+$/, "代碼只能包含大寫字母、數字和底線"),
  }),
);

type CreateCouponFormValues = z.infer<typeof createCouponSchema>;
type UpdateCouponFormValues = z.infer<typeof updateCouponSchema>;

const formatDate = (dateString: string | null | undefined) => {
  if (!dateString) return "-";
  try {
    return format(new Date(dateString), "yyyy/MM/dd");
  } catch (e) {
    try {
      return new Date(dateString).toLocaleDateString("zh-TW", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
    } catch (fallbackError) {
      return "無效日期";
    }
  }
};

const formatValue = (coupon: CouponData) => {
  if (coupon.coupon_type === CouponType.FIXED) {
    return `$ ${coupon.amount}`;
  }
  if (coupon.coupon_type === CouponType.PERCENTAGE) {
    return `${coupon.percentage}%`;
  }
  if (coupon.coupon_type === CouponType.FULL_ORDER) {
    return `全額`;
  }
  return "-";
};

function AddCouponDialog({ refetch }: { refetch: () => void }) {
  const [open, setOpen] = useState(false);
  const createMutation = useCreateCoupon();

  const form = useForm<CreateCouponFormValues>({
    resolver: zodResolver(createCouponSchema),
    defaultValues: {
      name: "",
      description: "",
      coupon_code: "",
      coupon_type: undefined,
      amount: undefined,
      percentage: undefined,
      valid_from: undefined,
      valid_until: undefined,
      max_usage: -1,
      per_user_limit: 1,
      target_course: undefined,
      is_active: true,
    },
  });

  const { trigger: triggerCreate, setValue: setCreateValue } = form;
  const createCouponType = form.watch("coupon_type");

  // Effect to handle coupon type changes in AddCouponDialog
  useEffect(() => {
    if (createCouponType === CouponType.FIXED) {
      setCreateValue("percentage", undefined);
    } else if (createCouponType === CouponType.PERCENTAGE) {
      setCreateValue("amount", undefined);
    } else if (createCouponType === CouponType.FULL_ORDER) {
      setCreateValue("amount", undefined);
      setCreateValue("percentage", undefined);
    }
  }, [createCouponType, setCreateValue]);
  async function onSubmit(values: CreateCouponFormValues) {
    const apiData: CouponCreateData = {
      name: values.name,
      coupon_type: values.coupon_type,
      coupon_code: values.coupon_code,
      amount: values.amount ?? null,
      percentage: values.percentage ?? null,
      max_usage: values.max_usage,
      per_user_limit: values.per_user_limit ?? null,
      target_course: values.target_course ?? null,
      description: values.description ?? null,
      valid_from: values.valid_from.toISOString(),
      valid_until: values.valid_until.toISOString(),
    };
    console.log("Submitting:", apiData);

    try {
      await createMutation.mutateAsync(apiData, {
        onSuccess: () => {
          toast.success(`優惠券 "${values.name}" 已新增`);
          refetch();
          setOpen(false);
          form.reset();
        },
        onError: (error) => {
          toast.error(`新增優惠券失敗: ${error.message}`);
          console.error("Create coupon error:", error);
        },
      });
    } catch (error) {
      // Error already handled by onError in mutateAsync
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">新增</span>優惠券
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>新增優惠券</DialogTitle>
          <DialogDescription>填寫以下資訊以建立新的優惠券。</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid max-h-[70vh] gap-4 overflow-y-auto p-1 pr-4"
          >
            <FormField
              control={form.control}
              name="coupon_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>優惠券代碼 *</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：SUMMER25OFF" {...field} />
                  </FormControl>
                  <FormDescription>
                    只能包含大寫字母、數字和底線。
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>名稱 *</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：夏季特賣" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>描述</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="選填，說明優惠券用途"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="coupon_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>類型 *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="選擇優惠券類型" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={CouponType.PERCENTAGE}>
                        百分比
                      </SelectItem>
                      <SelectItem value={CouponType.FIXED}>固定金額</SelectItem>
                      <SelectItem value={CouponType.FULL_ORDER}>
                        全單免費
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {createCouponType === CouponType.FIXED && (
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>折扣金額 ($) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="例如：100"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {createCouponType === CouponType.PERCENTAGE && (
              <FormField
                control={form.control}
                name="percentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>折扣百分比 (%) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="100"
                        placeholder="例如：25"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="valid_from"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>起始日期 *</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>選擇日期</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date < new Date(new Date().setHours(0, 0, 0, 0))
                        }
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="valid_until"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>結束日期 *</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>選擇日期</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date <
                          (form.getValues("valid_from") ||
                            new Date(new Date().setHours(0, 0, 0, 0)))
                        }
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="max_usage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>最大使用次數</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="-1 表示無限"
                        {...field}
                        value={field.value ?? ""}
                        className="flex-1"
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === "-") {
                            field.onChange(value);
                            return;
                          }
                          const num = parseInt(value, 10);
                          if (value === "" || isNaN(num)) {
                            field.onChange(-1);
                          } else if (num === -1 || num > 0) {
                            field.onChange(num);
                          } else {
                            field.onChange(1);
                          }
                        }}
                        onBlur={(e) => {
                          const value = field.value;
                          if (
                            value === "-" ||
                            (typeof value === "number" &&
                              value <= 0 &&
                              value !== -1)
                          ) {
                            field.onChange(-1);
                          }
                          form.trigger("max_usage");
                        }}
                      />
                      <Button
                        type="button"
                        variant={field.value === -1 ? "secondary" : "outline"}
                        onClick={() => {
                          field.onChange(-1);
                        }}
                        title="設為無限 (-1)"
                      >
                        <InfinityIcon className="size-4" />
                        {field.value === -1 && (
                          <span className="ml-1">無限</span>
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormDescription>
                    輸入 -1 或點擊 ∞ 按鈕表示無限制。
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="per_user_limit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>每位使用者限制次數</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      placeholder="1"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormDescription>
                    每位使用者可套用此優惠券的次數。
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="target_course"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>目標課程 ID</FormLabel>
                  <FormControl>
                    <CourseSelector
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="選擇指定課程 (選填)"
                      disabled={field.disabled}
                    />
                  </FormControl>
                  <FormDescription>留空表示適用所有課程。</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="border-surface-3 bg-surface-1 flex flex-row items-center space-y-0 space-x-3 rounded-lg border p-4 shadow-xs">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>立即啟用</FormLabel>
                    <FormDescription>
                      建立後是否立即讓使用者可以套用此優惠券。
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  取消
                </Button>
              </DialogClose>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "建立中⋯" : "建立優惠券"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function EditCouponDialog({
  coupon,
  refetch,
}: {
  coupon: CouponData;
  refetch: () => void;
}) {
  const [open, setOpen] = useState(false);
  const updateMutation = useUpdateCoupon();

  const form = useForm<UpdateCouponFormValues>({
    resolver: zodResolver(updateCouponSchema),
    defaultValues: {
      name: coupon.name,
      description: coupon.description ?? "",
      coupon_type: coupon.coupon_type,
      amount: coupon.amount ?? undefined,
      percentage: coupon.percentage ?? undefined,
      valid_from: coupon.valid_from ? new Date(coupon.valid_from) : undefined,
      valid_until: coupon.valid_until
        ? new Date(coupon.valid_until)
        : undefined,
      max_usage: coupon.max_usage ?? -1,
      per_user_limit: coupon.per_user_limit ?? 1,
      target_course: coupon.target_course ?? undefined,
      is_active: coupon.is_active,
    },
  });

  const { trigger: triggerUpdate, setValue: setUpdateValue } = form;
  const updateCouponType = form.watch("coupon_type");

  // Effect to handle coupon type changes in EditCouponDialog
  useEffect(() => {
    if (updateCouponType === CouponType.FIXED) {
      setUpdateValue("percentage", undefined);
    } else if (updateCouponType === CouponType.PERCENTAGE) {
      setUpdateValue("amount", undefined);
    } else if (updateCouponType === CouponType.FULL_ORDER) {
      setUpdateValue("amount", undefined);
      setUpdateValue("percentage", undefined);
    }
  }, [updateCouponType, setUpdateValue]);

  async function onSubmit(values: UpdateCouponFormValues) {
    const apiData: CouponUpdateData = {
      ...values,
      amount: values.amount ?? null,
      percentage: values.percentage ?? null,
      per_user_limit: values.per_user_limit ?? null,
      target_course: values.target_course ?? null,
      description: values.description ?? null,
      valid_from: values.valid_from?.toISOString(),
      valid_until: values.valid_until?.toISOString(),
    };
    console.log("Updating:", apiData);

    try {
      await updateMutation.mutateAsync(
        { code: coupon.coupon_code, data: apiData },
        {
          onSuccess: () => {
            toast.success(`優惠券 "${values.name}" 已更新`);
            refetch();
            setOpen(false);
          },
          onError: (error) => {
            toast.error(`更新優惠券失敗: ${error.message}`);
            console.error("Update coupon error:", error);
          },
        },
      );
    } catch (error) {
      // Error already handled by onError in mutateAsync
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="size-8">
          <Pencil size={16} />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>編輯優惠券 ({coupon.coupon_code})</DialogTitle>
          <DialogDescription>修改以下資訊。代碼無法變更。</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid max-h-[70vh] gap-4 overflow-y-auto p-1 pr-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>名稱 *</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：夏季特賣" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>描述</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="選填，說明優惠券用途"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="coupon_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>類型 *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="選擇優惠券類型" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={CouponType.PERCENTAGE}>
                        百分比
                      </SelectItem>
                      <SelectItem value={CouponType.FIXED}>固定金額</SelectItem>
                      <SelectItem value={CouponType.FULL_ORDER}>
                        全單免費
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {updateCouponType === CouponType.FIXED && (
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>折扣金額 ($) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="例如：100"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {updateCouponType === CouponType.PERCENTAGE && (
              <FormField
                control={form.control}
                name="percentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>折扣百分比 (%) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="100"
                        placeholder="例如：25"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="valid_from"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>起始日期 *</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>選擇日期</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date < new Date(new Date().setHours(0, 0, 0, 0))
                        }
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="valid_until"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>結束日期 *</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>選擇日期</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date <
                          (form.getValues("valid_from") ||
                            new Date(new Date().setHours(0, 0, 0, 0)))
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="max_usage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>最大使用次數</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="-1 表示無限"
                        {...field}
                        value={field.value ?? ""}
                        className="flex-1"
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === "-") {
                            field.onChange(value);
                            return;
                          }
                          const num = parseInt(value, 10);
                          if (value === "" || isNaN(num)) {
                            field.onChange(-1);
                          } else if (num === -1 || num > 0) {
                            field.onChange(num);
                          } else {
                            field.onChange(1);
                          }
                        }}
                        onBlur={(e) => {
                          const value = field.value;
                          if (
                            value === "-" ||
                            (typeof value === "number" &&
                              value <= 0 &&
                              value !== -1)
                          ) {
                            field.onChange(-1);
                          }
                          form.trigger("max_usage");
                        }}
                      />
                      <Button
                        type="button"
                        variant={field.value === -1 ? "secondary" : "outline"}
                        onClick={() => {
                          field.onChange(-1);
                        }}
                        title="設為無限 (-1)"
                      >
                        <InfinityIcon className="size-4" />
                        {field.value === -1 && (
                          <span className="ml-1">無限</span>
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormDescription>
                    輸入 -1 或點擊 ∞ 按鈕表示無限制。
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="per_user_limit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>每位使用者限制次數</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      placeholder="1"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormDescription>
                    每位使用者可套用此優惠券的次數。
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="target_course"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>目標課程 ID</FormLabel>
                  <FormControl>
                    <CourseSelector
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="選擇指定課程 (選填)"
                      disabled={field.disabled}
                    />
                  </FormControl>
                  <FormDescription>留空表示適用所有課程。</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="border-surface-3 flex flex-row items-center space-y-0 space-x-3 rounded-md border p-4 shadow-xs">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>啟用狀態</FormLabel>
                    <FormDescription>此優惠券目前是否可用。</FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  取消
                </Button>
              </DialogClose>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "儲存中..." : "儲存變更"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function DisableCouponDialog({
  coupon,
  refetch,
}: {
  coupon: CouponData;
  refetch: () => void;
}) {
  const disableMutation = useDisableCoupon();

  const handleDisable = async () => {
    try {
      await disableMutation.mutateAsync(
        { code: coupon.coupon_code },
        {
          onSuccess: () => {
            toast.success(`優惠券 "${coupon.name}" 已停用`);
            refetch();
          },
          onError: (error) => {
            toast.error(`停用優惠券失敗: ${error.message}`);
            console.error("Disable coupon error:", error);
          },
        },
      );
    } catch (error) {
      // Error handled by onError
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-destructive hover:text-destructive size-8"
          disabled={!coupon.is_active || disableMutation.isPending}
        >
          <Trash2 size={16} />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>確認停用優惠券？</AlertDialogTitle>
          <AlertDialogDescription>
            確定要停用優惠券{" "}
            <span className="font-semibold">{coupon.name}</span> (
            <span className="font-mono">{coupon.coupon_code}</span>)
            嗎？停用後使用者將無法再套用此優惠券，但已套用者不受影響。此操作無法復原（但可以重新啟用）。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={disableMutation.isPending}>
            取消
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDisable}
            disabled={disableMutation.isPending}
            className="bg-red-500 text-red-50 hover:bg-red-600"
          >
            {disableMutation.isPending ? "停用中..." : "確認停用"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function Page() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const {
    data: allCoupons,
    isLoading: isLoadingAll,
    refetch: refetchAllCoupons,
    isError: isErrorAll,
    error: errorAll,
  } = useCoupons(page, PAGE_SIZE);

  const {
    data: searchCoupons,
    isLoading: isLoadingSearch,
    refetch: refetchSearchCoupons,
    isError: isErrorSearch,
    error: errorSearch,
  } = useSearchCoupons(search, page, PAGE_SIZE);

  const coupons = search !== "" ? searchCoupons?.data : allCoupons?.data;
  const count = search !== "" ? searchCoupons?.count : allCoupons?.count;
  const maxPage = Math.ceil((count ?? PAGE_SIZE) / PAGE_SIZE);
  const isLoading = search !== "" ? isLoadingSearch : isLoadingAll;
  const isError = search !== "" ? isErrorSearch : isErrorAll;
  const error = search !== "" ? errorSearch : errorAll;

  const handleRefetch = () => {
    refetchAllCoupons();
    if (search !== "") {
      refetchSearchCoupons();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 max-sm:flex-col max-sm:items-start">
        <div className="text-xl font-semibold md:text-2xl">優惠券管理</div>
        <div className="flex flex-1 items-center justify-end gap-2">
          <Input
            placeholder="搜尋優惠券代碼或名稱..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-64"
          />
          <AddCouponDialog refetch={handleRefetch} />
        </div>
      </div>
      {isError && (
        <div className="border-destructive/50 bg-destructive/10 text-destructive flex flex-col items-center justify-center rounded-xl border p-8 text-center">
          <TicketSlash className="mb-4 size-16" />
          <h3 className="mb-2 text-xl font-semibold">載入優惠券時發生錯誤</h3>
          <p className="text-sm">
            {error?.message || "請稍後再試或聯絡管理員。"}
          </p>
          <Button
            variant="destructive"
            onClick={handleRefetch}
            className="mt-4"
          >
            重試
          </Button>
        </div>
      )}

      {/* Desktop Table View */}
      {!isError && (
        <div className="border-surface-2 bg-surface-1 hidden rounded-xl border md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>代碼</TableHead>
                <TableHead>名稱</TableHead>
                <TableHead>類型</TableHead>
                <TableHead>數值</TableHead>
                <TableHead>效期</TableHead>
                <TableHead>用量</TableHead>
                <TableHead>狀態</TableHead>
                <TableHead className="w-24 text-center">動作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <>
                  {[...Array(10)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="mb-1 h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-12 rounded-full" />
                      </TableCell>
                      <TableCell className="flex items-center justify-center gap-2">
                        <Skeleton className="size-8 rounded-md" />
                        <Skeleton className="size-8 rounded-md" />
                      </TableCell>
                    </TableRow>
                  ))}
                </>
              ) : (
                coupons?.map((coupon: CouponData) => (
                  <TableRow key={coupon.coupon_code}>
                    <TableCell className="font-mono">
                      {coupon.coupon_code}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold">{coupon.name}</div>
                      <div className="text-muted-foreground text-xs">
                        {coupon.description}
                      </div>
                    </TableCell>
                    <TableCell>
                      {coupon.coupon_type === CouponType.FIXED
                        ? "固定金額"
                        : coupon.coupon_type === CouponType.PERCENTAGE
                          ? "百分比"
                          : "全單免費"}
                    </TableCell>
                    <TableCell>{formatValue(coupon)}</TableCell>
                    <TableCell className="text-xs">
                      {formatDate(coupon.valid_from)} -{" "}
                      {formatDate(coupon.valid_until)}
                    </TableCell>
                    <TableCell>
                      {coupon.used_count} /{" "}
                      {coupon.max_usage === null || coupon.max_usage === -1
                        ? "∞"
                        : coupon.max_usage}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={coupon.is_active ? "default" : "destructive"}
                      >
                        {coupon.is_active ? "啟用" : "停用"}
                      </Badge>
                    </TableCell>
                    <TableCell className="flex items-center justify-center gap-1">
                      <EditCouponDialog
                        coupon={coupon}
                        refetch={handleRefetch}
                      />
                      <DisableCouponDialog
                        coupon={coupon}
                        refetch={handleRefetch}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
              {!isLoading && coupons?.length === 0 && !isError && (
                <TableRow>
                  <TableCell colSpan={8}>
                    <div className="text-muted-foreground flex min-h-[200px] flex-col items-center justify-center gap-4 text-center">
                      <TicketSlash className="size-16" />
                      <h3 className="text-lg font-semibold">
                        {search !== ""
                          ? "找不到符合條件的優惠券"
                          : "目前沒有任何優惠券"}
                      </h3>
                      {search === "" && (
                        <p className="text-sm">
                          點擊右上角的按鈕來新增第一張優惠券吧！
                        </p>
                      )}
                      {search !== "" && (
                        <Button variant="outline" onClick={() => setSearch("")}>
                          清除搜尋條件
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Mobile Card View */}
      {!isError && (
        <div className="space-y-3 md:hidden">
          {isLoading ? (
            <>
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="border-surface-2 bg-surface-1 rounded-xl border p-4"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                    <div className="flex gap-1">
                      <Skeleton className="size-8 rounded-md" />
                      <Skeleton className="size-8 rounded-md" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </div>
              ))}
            </>
          ) : coupons && coupons.length > 0 ? (
            coupons.map((coupon: CouponData) => (
              <div
                key={coupon.coupon_code}
                className="border-surface-2 bg-surface-1 rounded-xl border"
              >
                <div
                  className={cn(
                    "rounded-t-xl bg-black text-center text-xs text-white",
                    coupon.is_active ? "bg-green-500" : "bg-red-500",
                  )}
                >
                  {coupon.is_active ? "啟用" : "停用"}
                </div>
                <div className="p-4">
                  <div className="mb-3 flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 rounded font-mono text-sm">
                        {coupon.coupon_code}
                      </div>
                      <div className="truncate text-base font-semibold">
                        {coupon.name}
                      </div>
                      {coupon.description && (
                        <div className="text-muted-foreground truncate text-sm">
                          {coupon.description}
                        </div>
                      )}
                    </div>
                    <div className="ml-2 flex shrink-0 flex-col gap-1">
                      <EditCouponDialog
                        coupon={coupon}
                        refetch={handleRefetch}
                      />
                      <DisableCouponDialog
                        coupon={coupon}
                        refetch={handleRefetch}
                      />
                    </div>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">類型：</span>
                      <span>
                        {coupon.coupon_type === CouponType.FIXED
                          ? "固定金額"
                          : coupon.coupon_type === CouponType.PERCENTAGE
                            ? "百分比"
                            : "全單免費"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">數值：</span>
                      <span className="font-medium">{formatValue(coupon)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">效期：</span>
                      <span className="text-xs">
                        {formatDate(coupon.valid_from)} -{" "}
                        {formatDate(coupon.valid_until)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">用量：</span>
                      <span>
                        {coupon.used_count} /{" "}
                        {coupon.max_usage === null || coupon.max_usage === -1
                          ? "∞"
                          : coupon.max_usage}
                      </span>
                    </div>
                  </div>
                </div>{" "}
              </div>
            ))
          ) : (
            !isLoading &&
            coupons?.length === 0 &&
            !isError && (
              <div className="border-surface-2 bg-surface-1 text-muted-foreground rounded-xl border p-8 text-center">
                <TicketSlash className="mx-auto mb-4 size-16" />
                <h3 className="mb-2 text-lg font-semibold">
                  {search !== ""
                    ? "找不到符合條件的優惠券"
                    : "目前沒有任何優惠券"}
                </h3>
                {search === "" && (
                  <p className="text-sm">
                    點擊右上角的按鈕來新增第一張優惠券吧！
                  </p>
                )}
                {search !== "" && (
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setSearch("")}
                  >
                    清除搜尋條件
                  </Button>
                )}
              </div>
            )
          )}
        </div>
      )}

      {!isLoading && !isError && maxPage > 1 && (
        <div className="flex justify-end gap-2">
          <Pagination
            color="secondary"
            page={page}
            total={maxPage}
            onChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
