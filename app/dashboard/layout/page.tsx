"use client";
import { useLandingPageConfig, Course } from "@/hooks/useAPI";
import { useQueryClient } from "@tanstack/react-query";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import { useEffect, useState } from "react";
import useJWT from "@/hooks/useJWT";
import { toast } from "sonner";

import { motion, Reorder, AnimatePresence } from "motion/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  GripVertical,
  Plus,
  Trash2,
  List,
  Clock,
  Flame,
  Shuffle,
  Sparkles,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import CourseSelector from "@/app/dashboard/layout/CourseSelector";
import CourseItem from "@/app/dashboard/layout/Course";
interface Section {
  id: string;
  title: string;
  description: string;
  type: "manual" | "latest" | "popular" | "random" | "suggest";
  courses?: number[];
  max_courses?: number;
  isOpen?: boolean;
}

export default function Page() {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const queryClient = useQueryClient();
  const { jwt } = useJWT();
  const { isPending, error, data } = useLandingPageConfig();
  const [sections, setSections] = useState<Section[]>([]);
  const [courseSelectorOpen, setCourseSelectorOpen] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setSections(
        data.map((section: any) => ({
          ...section,
          id: crypto.randomUUID(),
          isOpen: false,
        })),
      );
    }
  }, [data, isPending, error]);

  async function handleSubmit() {
    const toastId = toast.loading("儲存中⋯⋯", {
      duration: Infinity,
    });
    const response = await fetch(`${API_HOST}management/landing_page`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({
        data: sections.map(({ id, isOpen, ...section }) => section),
      }),
    });
    toast.dismiss(toastId);
    if (response.status === 200) {
      toast.success("已成功儲存板塊設定");
      queryClient.invalidateQueries({ queryKey: ["landing-page"] });
    } else {
      toast.error("儲存失敗，請稍後再試");
    }
  }

  function handleAddSection() {
    setSections([
      ...sections,
      {
        id: crypto.randomUUID(),
        title: "",
        description: "",
        type: "manual",
        courses: [],
        isOpen: true,
      },
    ]);
  }

  function handleRemoveSection(id: string) {
    setSections(sections.filter((section) => section.id !== id));
  }

  function handleSectionChange(id: string, field: keyof Section, value: any) {
    setSections(
      sections.map((section) =>
        section.id === id ? { ...section, [field]: value } : section,
      ),
    );
  }

  function toggleSection(id: string) {
    setSections(
      sections.map((section) => ({
        ...section,
        isOpen: section.id === id ? !section.isOpen : false,
      })),
    );
  }

  return (
    <div>
      {isPending && <Loader />}
      {error && <Error />}
      {sections.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-xl"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h1 className="text-2xl font-semibold md:text-3xl">首頁板塊管理</h1>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleAddSection}>
                <Plus size={20} className="mr-2" />
                新增板塊
              </Button>
              <Button onClick={handleSubmit}>儲存</Button>
            </div>
          </div>

          <Reorder.Group axis="y" values={sections} onReorder={setSections}>
            <AnimatePresence>
              {sections.map((section) => (
                <Reorder.Item
                  key={section.id}
                  value={section}
                  className="group relative cursor-move overflow-hidden rounded-lg border border-gray-100 bg-white dark:border-surface-3 dark:bg-surface-1"
                  initial={{
                    opacity: 0,
                    height: 0,
                    marginBottom: 0,
                  }}
                  animate={{
                    opacity: 1,
                    height: "auto",
                    marginBottom: 8,
                  }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  layout="position"
                >
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-50 transition-opacity group-hover:opacity-100">
                    <GripVertical size={20} />
                  </div>
                  <Collapsible
                    open={section.isOpen}
                    onOpenChange={() => toggleSection(section.id)}
                  >
                    <CollapsibleTrigger className="flex w-full items-center justify-between p-4 pl-10 hover:bg-slate-50 dark:hover:bg-surface-2">
                      <div className="flex items-center">
                        <span className="font-medium">
                          {section.title || "未命名板塊"}
                        </span>
                        <div className="flex items-center text-sm text-slate-500">
                          <span className="w-4 text-center">·</span>
                          <div className="flex items-center gap-1">
                            {section.type === "manual" && <List size={14} />}
                            {section.type === "latest" && <Clock size={14} />}
                            {section.type === "popular" && <Flame size={14} />}
                            {section.type === "random" && <Shuffle size={14} />}
                            {section.type === "suggest" && (
                              <Sparkles size={14} />
                            )}
                            <span>
                              {section.type === "manual"
                                ? "手動選擇"
                                : section.type === "latest"
                                  ? "最新課程"
                                  : section.type === "popular"
                                    ? "熱門課程"
                                    : section.type === "random"
                                      ? "隨機課程"
                                      : "推薦課程"}
                            </span>
                          </div>
                          <span className="w-4 text-center">·</span>
                          <span>
                            {section.type === "manual"
                              ? `${section.courses?.length || 0} 個課程`
                              : `最多 ${section.max_courses || 0} 個課程`}
                          </span>
                        </div>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          section.isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="p-4 pl-10">
                        <div className="mb-4 grid w-full items-center gap-1.5">
                          <Label>標題</Label>
                          <Input
                            value={section.title}
                            onChange={(e) =>
                              handleSectionChange(
                                section.id,
                                "title",
                                e.target.value,
                              )
                            }
                            placeholder="請輸入板塊標題"
                            required
                          />
                        </div>

                        <div className="mb-4 grid w-full items-center gap-1.5">
                          <Label>描述</Label>
                          <Textarea
                            value={section.description}
                            onChange={(e) =>
                              handleSectionChange(
                                section.id,
                                "description",
                                e.target.value,
                              )
                            }
                            placeholder="請輸入板塊描述"
                          />
                        </div>

                        <div className="mb-4 grid w-full items-center gap-1.5">
                          <Label>類型</Label>
                          <Select
                            value={section.type}
                            onValueChange={(value) =>
                              handleSectionChange(section.id, "type", value)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="manual">
                                <div className="flex items-center gap-2">
                                  <List size={16} />
                                  手動選擇
                                </div>
                              </SelectItem>
                              <SelectItem value="latest">
                                <div className="flex items-center gap-2">
                                  <Clock size={16} />
                                  最新課程
                                </div>
                              </SelectItem>
                              <SelectItem value="popular">
                                <div className="flex items-center gap-2">
                                  <Flame size={16} />
                                  熱門課程
                                </div>
                              </SelectItem>
                              <SelectItem value="random">
                                <div className="flex items-center gap-2">
                                  <Shuffle size={16} />
                                  隨機課程
                                </div>
                              </SelectItem>
                              <SelectItem value="suggest">
                                <div className="flex items-center gap-2">
                                  <Sparkles size={16} />
                                  推薦課程
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {section.type === "manual" ? (
                          <div className="mt-4">
                            <Label>課程</Label>
                            <div className="mb-4">
                              <Reorder.Group
                                axis="y"
                                values={section.courses || []}
                                onReorder={(newOrder) =>
                                  handleSectionChange(
                                    section.id,
                                    "courses",
                                    newOrder,
                                  )
                                }
                                className="space-y-2"
                              >
                                {section.courses?.map((courseId) => (
                                  <CourseItem
                                    key={courseId}
                                    courseId={courseId}
                                    onRemove={() => {
                                      setSections((prev) =>
                                        prev.map((s) =>
                                          s.id === section.id
                                            ? {
                                                ...s,
                                                courses:
                                                  s.courses?.filter(
                                                    (id) => id !== courseId,
                                                  ) || [],
                                              }
                                            : s,
                                        ),
                                      );
                                    }}
                                  />
                                ))}
                              </Reorder.Group>
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setEditingSectionId(section.id);
                                  setCourseSelectorOpen(true);
                                }}
                                className="mt-2 w-full"
                              >
                                新增課程
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="mb-4 grid w-full items-center gap-1.5">
                            <Label>顯示數量</Label>
                            <Input
                              type="number"
                              value={section.max_courses}
                              onChange={(e) =>
                                handleSectionChange(
                                  section.id,
                                  "max_courses",
                                  parseInt(e.target.value),
                                )
                              }
                              placeholder="請輸入顯示數量"
                              min={1}
                            />
                          </div>
                        )}
                        <div className="flex justify-end">
                          <Button
                            variant="destructive"
                            size="icon"
                            type="button"
                            onClick={() => handleRemoveSection(section.id)}
                          >
                            <Trash2 size={20} />
                          </Button>
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>
        </motion.div>
      )}
      {!isPending && !error && sections.length === 0 && (
        <div className="mx-auto max-w-xl py-10 text-center">
          <p className="mb-4 text-slate-500">尚未設定任何首頁板塊。</p>
          <Button onClick={handleAddSection}>
            <Plus size={20} className="mr-2" />
            新增第一個板塊
          </Button>
        </div>
      )}
      <CourseSelector
        open={courseSelectorOpen}
        onOpenChange={setCourseSelectorOpen}
        selectedCourses={
          sections.find((s) => s.id === editingSectionId)?.courses || []
        }
        onSelect={(course: Course) => {
          setSections((prev) =>
            prev.map((section) =>
              section.id === editingSectionId
                ? {
                    ...section,
                    courses: [...(section.courses || []), course.id],
                  }
                : section,
            ),
          );
        }}
      />
    </div>
  );
}
