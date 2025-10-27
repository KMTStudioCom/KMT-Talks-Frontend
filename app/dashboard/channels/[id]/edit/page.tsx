"use client";
import useJWT from "@/hooks/useJWT";
import { useGroupInfo } from "@/hooks/useAPI";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import ImageInput from "@/components/ImageInput";
import type { Tag } from "@/hooks/useAPI";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import Link from "next/link";
import { useEffect, useState, use } from "react";
import { Badge } from "@/components/ui/badge";
import TagInput from "@/components/TagInput";
import { useUpdateGroup } from "@/hooks/useAPI";

export default function Page(props: {
  params: Promise<{
    id: string;
  }>;
}) {
  const params = use(props.params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = params;
  const { isPending, error, data } = useGroupInfo(id);
  const { mutateAsync: updateGroupMutate } = useUpdateGroup(Number(id));

  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;

  const [groupId, setGroupId] = useState<string | number>("");
  const [name, setName] = useState("");
  const [viewScope, setViewScope] = useState("public");
  const [description, setDescription] = useState("");
  const [bannerUri, setBannerUri] = useState<null | string>(null);
  const [iconUri, setIconUri] = useState<null | string>(null);
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    if (data) {
      setName(data.name);
      setViewScope(data.view_scope);
      setDescription(data.description);
      setGroupId(data.id);
      setBannerUri(data.banner_uri);
      setIconUri(data.icon_uri);
      setTags(data.tags);
    }
  }, [data]);

  async function updateGroupForm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const body: {
      name: string;
      view_scope: string;
      description: string;
      banner_uri?: string;
      icon_uri?: string;
      tags?: number[];
    } = {
      name,
      view_scope: viewScope,
      description,
    };
    if (bannerUri) {
      body.banner_uri = bannerUri;
    }
    if (iconUri) {
      body.icon_uri = iconUri;
    }
    if (tags.length) {
      body.tags = tags?.map((tag) => tag.id) ?? [];
    }
    try {
      await updateGroupMutate({ ...body, view_scope: viewScope as any });
      router.push(`/dashboard/channels/${id}`);
    } catch (err) {
      console.error(err);
    }
  }
  return (
    <div className="container">
      {isPending && <Loader />}
      {error && <Error />}
      {!isPending && (
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-xl"
          onSubmit={updateGroupForm}
        >
          <h1 className="my-4 text-2xl font-semibold md:text-3xl">編輯頻道</h1>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="name">名稱</Label>
            <Input
              type="text"
              id="name"
              placeholder="請輸入頻道名稱"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="view_scope">存取權限</Label>
            <Select
              defaultValue="public"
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
            <Input
              type="text"
              id="description"
              placeholder="請輸入頻道簡介"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="description">頻道頭貼</Label>
            <ImageInput
              groupId={groupId}
              url={iconUri}
              setUrl={setIconUri}
              size="avatar"
            />
            <div className="text-sm text-slate-500 dark:text-slate-400">
              建議比例為 <Badge variant="outline">1:1</Badge>，最大尺寸為{" "}
              <Badge variant="outline">3840x3840</Badge>
            </div>
          </div>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="description">頻道封面</Label>
            <ImageInput
              groupId={groupId}
              url={bannerUri}
              setUrl={setBannerUri}
            />
            <div className="text-sm text-slate-500 dark:text-slate-400">
              建議比例為 <Badge variant="outline">16:9</Badge>，最大尺寸為{" "}
              <Badge variant="outline">3840x2160</Badge>
            </div>
          </div>
          <div className="mb-4 grid w-full items-center gap-1.5">
            <Label htmlFor="tags">標籤</Label>
            <TagInput tags={tags} setTags={setTags} />
          </div>
          <Button className="w-full" type="submit">
            完成
          </Button>
          <Button variant="outline" asChild className="mt-2 w-full">
            <Link href={`/dashboard/channels/${id}`}>取消</Link>
          </Button>
        </motion.form>
      )}
    </div>
  );
}
