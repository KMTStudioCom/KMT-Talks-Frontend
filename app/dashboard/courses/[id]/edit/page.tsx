"use client";
import { useCourseInfo } from "@/hooks/useAPI";
import type { Tutor, Tag } from "@/hooks/useAPI";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import { useEffect, useState, use } from "react";
import useJWT from "@/hooks/useJWT";

import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import ImageInput from "@/components/ImageInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import TutorInput from "@/components/TutorInput";
import TagInput from "@/components/TagInput";
import CategoryInput from "@/components/CategoryInput";

export default function CoursePage(props: {
  params: Promise<{
    id: string;
  }>;
}) {
  const params = use(props.params);
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const queryClient = useQueryClient();
  const router = useRouter();
  const { jwt } = useJWT();
  const { id } = params;
  const { isPending, error, data } = useCourseInfo(id);

  const [name, setName] = useState("");
  const [viewScope, setViewScope] = useState("public");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<Tag[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [bannerUri, setBannerUri] = useState<null | string>(null);
  const [category, setCategory] = useState<null | number>(null);
  const [enable, setEnable] = useState(true);

  useEffect(() => {
    if (data) {
      setName(data.name);
      setViewScope(data.view_scope);
      setDescription(data.description);
      setTutors(data.tutors);
      setTags(data.tags);
      setBannerUri(data.banner_uri);
      setCategory(data.category?.id ?? null);
      setEnable(data.enable);
    }
  }, [data]);
  async function editCourse() {
    const res = await fetch(`${API_HOST}course/${id}/update`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwt}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        description,
        tags: tags.map((tag) => tag.id),
        tutors: tutors.map((tutor) => tutor.id),
        view_scope: viewScope,
        banner_uri: bannerUri,
        category: category && category > 0 ? category : undefined,
        enable,
      }),
    });
    if (res.ok) {
      queryClient.removeQueries({ queryKey: ["course-info", id] });
      router.push(`/dashboard/courses/${id}`);
      return;
    }
  }
  return (
    <div>
      {isPending && <Loader />}
      {error && <Error />}
      {data && (
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-xl"
          onSubmit={(e) => e.preventDefault()}
        >
          <h1 className="my-4 text-2xl font-semibold md:text-3xl">編輯課程</h1>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="course-name">名稱</Label>
            <Input
              type="text"
              id="course-name"
              placeholder="請輸入課程名稱"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="description">課程封面</Label>
            <ImageInput
              groupId={data.group_id}
              url={bannerUri}
              setUrl={setBannerUri}
            />
            <div className="text-sm text-slate-500 dark:text-slate-400">
              建議比例為 <Badge variant="outline">16:9</Badge>，最大尺寸為{" "}
              <Badge variant="outline">3840x2160</Badge>
            </div>
          </div>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="view_scope">存取權限</Label>
            <Select
              value={viewScope}
              onValueChange={(value) => setViewScope(value)}
            >
              <SelectTrigger id="view_scope">
                <SelectValue placeholder="" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">公開</SelectItem>
                <SelectItem value="group">僅限頻道成員</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="description">簡介</Label>
            <Textarea
              id="description"
              placeholder="請輸入課程簡介"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="tutors">分類</Label>
            <CategoryInput value={category || 0} onChange={setCategory} />
          </div>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="tags">標籤</Label>
            <TagInput tags={tags} setTags={setTags} />
          </div>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="tutors">講師</Label>
            <TutorInput tutors={tutors} setTutors={setTutors} />
          </div>
          <div className="bg-surface-1 border-surface-4 mb-4 flex w-full items-center justify-between rounded-lg border px-4 py-2">
            <div className="space-y-0.5">
              <Label htmlFor="enable">上架</Label>
              <div className="text-sm text-slate-500 dark:text-slate-400">
                {enable
                  ? "上架課程，使用者可以觀賞此課程"
                  : "下架課程，僅管理員可以存取"}
              </div>
            </div>
            <Switch id="enable" checked={enable} onCheckedChange={setEnable} />
          </div>
          <Button className="w-full" onClick={editCourse}>
            完成
          </Button>
        </motion.form>
      )}
    </div>
  );
}
