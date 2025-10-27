"use client";
import { useState } from "react";
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/hooks/useAPI";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 25;

export default function Page() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
  });
  const [editCategory, setEditCategory] = useState<any>(null);
  const [deleteCategory, setDeleteCategory] = useState<any>(null);

  const {
    data: categories,
    isLoading,
    refetch: refetchCategories,
  } = useCategories(page, PAGE_SIZE);
  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();

  const maxPage = Math.ceil((categories?.count ?? PAGE_SIZE) / PAGE_SIZE);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const toastId = toast.loading("正在建立分類...");
    try {
      await createCategoryMutation.mutateAsync({
        name: newCategory.name,
        description: newCategory.description,
        icon_uri: null,
      });
      toast.success("分類建立成功！");
      setIsDialogOpen(false);
      setNewCategory({ name: "", description: "" });
      refetchCategories();
    } catch (error) {
      toast.error("建立分類失敗");
    } finally {
      toast.dismiss(toastId);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 max-sm:flex-col max-sm:items-start">
        <div className="text-xl font-semibold md:text-2xl">分類管理</div>
        <div className="flex flex-1 items-center justify-end gap-2">
          <Input
            placeholder="搜尋分類..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">新增</span>分類
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>新增分類</DialogTitle>
                <DialogDescription>請填寫分類的基本資訊。</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateCategory} className="space-y-4">
                <div className="grid w-full gap-1.5">
                  <Label htmlFor="name">名稱</Label>
                  <Input
                    id="name"
                    value={newCategory.name}
                    onChange={(e) =>
                      setNewCategory({ ...newCategory, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="grid w-full gap-1.5">
                  <Label htmlFor="description">描述</Label>
                  <Textarea
                    id="description"
                    value={newCategory.description}
                    onChange={(e) =>
                      setNewCategory({
                        ...newCategory,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit">建立</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>編輯分類</DialogTitle>
                <DialogDescription>修改分類的基本資訊。</DialogDescription>
              </DialogHeader>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const toastId = toast.loading("正在更新分類...");
                  try {
                    await updateCategoryMutation.mutateAsync({
                      id: editCategory.id,
                      data: {
                        name: editCategory.name,
                        description: editCategory.description,
                        icon_uri: null,
                      },
                    });
                    toast.success("分類更新成功！");
                    setIsEditDialogOpen(false);
                    refetchCategories();
                  } catch (error) {
                    toast.error("更新分類失敗");
                  } finally {
                    toast.dismiss(toastId);
                  }
                }}
                className="space-y-4"
              >
                <div className="grid w-full gap-1.5">
                  <Label htmlFor="edit-name">名稱</Label>
                  <Input
                    id="edit-name"
                    value={editCategory?.name || ""}
                    onChange={(e) =>
                      setEditCategory({ ...editCategory, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="grid w-full gap-1.5">
                  <Label htmlFor="edit-description">描述</Label>
                  <Textarea
                    id="edit-description"
                    value={editCategory?.description || ""}
                    onChange={(e) =>
                      setEditCategory({
                        ...editCategory,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit">更新</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>刪除分類</DialogTitle>
                <DialogDescription>
                  確定要刪除「{deleteCategory?.name}」分類嗎？此操作無法復原。
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsDeleteDialogOpen(false)}
                >
                  取消
                </Button>
                <Button
                  variant="destructive"
                  onClick={async () => {
                    const toastId = toast.loading("正在刪除分類...");
                    try {
                      await deleteCategoryMutation.mutateAsync(
                        deleteCategory.id,
                      );
                      toast.success("分類已刪除！");
                      setIsDeleteDialogOpen(false);
                      refetchCategories();
                    } catch (error) {
                      toast.error("刪除分類失敗");
                    } finally {
                      toast.dismiss(toastId);
                    }
                  }}
                >
                  刪除
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      {/* Desktop Table View */}
      <div className="border-surface-2 bg-surface-1 hidden rounded-xl border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>名稱</TableHead>
              <TableHead className="w-24">動作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <>
                {[...Array(10)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="mt-0.5 h-4 w-32" />
                    </TableCell>
                    <TableCell className="flex items-center justify-center gap-2">
                      <Skeleton className="size-10" />
                      <Skeleton className="size-10" />
                    </TableCell>
                  </TableRow>
                ))}
              </>
            ) : categories?.data && categories.data.length > 0 ? (
              categories.data.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <div className="font-medium">{category.name}</div>
                    <div className="mt-0.5 opacity-75">
                      {category.description}
                    </div>
                  </TableCell>
                  <TableCell className="flex items-center justify-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      onClick={() => {
                        setEditCategory(category);
                        setIsEditDialogOpen(true);
                      }}
                    >
                      <Pencil size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      onClick={() => {
                        setDeleteCategory(category);
                        setIsDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="text-center text-slate-400 dark:text-slate-600"
                >
                  找不到符合的分類
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="space-y-3 md:hidden">
        {isLoading ? (
          <>
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="border-surface-2 bg-surface-1 rounded-xl border p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-56" />
                  </div>
                  <div className="ml-2 flex shrink-0 flex-col gap-1">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                  </div>
                </div>
              </div>
            ))}
          </>
        ) : categories?.data && categories.data.length > 0 ? (
          categories.data.map((category) => (
            <div
              key={category.id}
              className="border-surface-2 bg-surface-1 rounded-xl border p-4"
            >
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-semibold">
                    {category.name}
                  </div>
                  {category.description && (
                    <div className="text-muted-foreground mt-1 text-sm">
                      {category.description}
                    </div>
                  )}
                </div>
                <div className="ml-2 flex shrink-0 flex-col gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={() => {
                      setEditCategory(category);
                      setIsEditDialogOpen(true);
                    }}
                  >
                    <Pencil size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={() => {
                      setDeleteCategory(category);
                      setIsDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="border-surface-2 bg-surface-1 text-muted-foreground rounded-xl border p-8 text-center">
            找不到符合的分類
          </div>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Pagination
          color="secondary"
          page={page}
          total={maxPage}
          onChange={setPage}
        />
      </div>
    </div>
  );
}
