"use client";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateGroup } from "@/hooks/useAPI";

export default function Page() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [viewScope, setViewScope] = useState("public");
  const { mutateAsync: createGroup } = useCreateGroup();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const group = await createGroup({ name, view_scope: viewScope as any });
      router.push(`/dashboard/channels/${group.id}/edit`);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="container">
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mx-auto max-w-xl"
        onSubmit={onSubmit}
      >
        <h1 className="my-4 text-2xl font-semibold md:text-3xl">建立頻道</h1>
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
        <Button className="w-full" type="submit">
          繼續
        </Button>
      </motion.form>
    </div>
  );
}
