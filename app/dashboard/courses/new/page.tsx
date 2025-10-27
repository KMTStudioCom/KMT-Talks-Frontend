"use client";

import type { Tutor, Tag } from "@/hooks/useAPI";
import { useMyGroups } from "@/hooks/useAPI";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useQueryState, parseAsInteger } from "nuqs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ImageInput from "@/components/ImageInput";
import { useState } from "react";
import useJWT from "@/hooks/useJWT";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import TutorInput from "@/components/TutorInput";
import TagInput from "@/components/TagInput";
import CategoryInput from "@/components/CategoryInput";
import { Suspense } from "react";

export default function Page() {
  return (
    // You could have a loading skeleton as the `fallback` too
    <Suspense>
      <PageComponent />
    </Suspense>
  );
}

function PageComponent() {
  const { isPending, data } = useMyGroups();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [name, setName] = useState("");
  const [viewScope, setViewScope] = useState("public");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<Tag[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [groupId, setGroupId] = useQueryState(
    "group",
    parseAsInteger.withDefault(0),
  );
  const [bannerUri, setBannerUri] = useState<null | string>(null);
  const [category, setCategory] = useState<number>(-1);
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const { jwt } = useJWT();
  async function createGroup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // group_id (int): Group ID.
    const response = await fetch(`${API_HOST}course/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({
        name,
        view_scope: viewScope,
        description,
        tags: tags.map((tag) => tag.id),
        tutors: tutors.map((tutor) => tutor.id),
        group_id: groupId,
        banner_uri: bannerUri,
      }),
    });
    if (response.ok) {
      const data = (await response.json()) as { id: number };
      queryClient.removeQueries({ queryKey: ["course-data", 1, 50] });
      router.push(`/dashboard/courses/${data.id}`);
    }
  }
  return (
    <div className="container">
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mx-auto max-w-xl"
        onSubmit={createGroup}
      >
        <h1 className="my-4 text-2xl font-semibold md:text-3xl">建立課程</h1>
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
          <Label htmlFor="view_scope">頻道</Label>
          <Select
            value={groupId?.toString()}
            onValueChange={(value) => setGroupId(parseInt(value))}
            required
            disabled
          >
            <SelectTrigger id="view_scope">
              <SelectValue placeholder="" />
            </SelectTrigger>
            <SelectContent>
              {isPending && <SelectItem value="0">載入中...</SelectItem>}
              {data &&
                data.groups.map((item) => (
                  <SelectItem key={item.id} value={item.id.toString()}>
                    {item.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
        <div className="mb-4 grid w-full items-center gap-1.5">
          <Label htmlFor="description">課程封面</Label>
          <ImageInput groupId={groupId} url={bannerUri} setUrl={setBannerUri} />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            建議比例為 <Badge variant="outline">16:9</Badge>，最大尺寸為{" "}
            <Badge variant="outline">3840x2160</Badge>
          </p>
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
          <CategoryInput value={category} onChange={setCategory} />
        </div>
        <div className="mb-4 grid w-full items-center gap-1.5">
          <Label htmlFor="tags">標籤</Label>
          <TagInput tags={tags} setTags={setTags} />
        </div>
        <div className="mb-4 grid w-full items-center gap-1.5">
          <Label htmlFor="tutors">講師</Label>
          <TutorInput tutors={tutors} setTutors={setTutors} />
        </div>
        <Button className="w-full" type="submit">
          建立課程
        </Button>
      </motion.form>
    </div>
  );
}
