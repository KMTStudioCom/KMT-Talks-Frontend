"use client";
import { useEffect, useState } from "react";
import useJWT from "@/hooks/useJWT";
import { CheckCircle, XCircle, Loader } from "lucide-react";

export default function TutorAvatarInput({
  tutorId,
  url,
  setUrl,
}: {
  tutorId: number | string;
  url: string | null;
  setUrl: (value: string) => void;
}) {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const { jwt } = useJWT();
  const [inputId] = useState(
    `image-input-${Math.random().toString(36).substring(2)}`,
  );
  const [status, setStatus] = useState("noImage");

  useEffect(() => {
    setStatus(url ? "imageExists" : "noImage");
  }, [url]);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus("uploading");
    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch(`${API_HOST}tutors/${tutorId}/avatar`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = (await response.json()) as { image_uri: string };
        setUrl(data.image_uri);
        setStatus("imageUploaded");
      } else {
        console.error("Failed to upload image");
        setStatus("uploadFailed");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      setStatus("uploadError");
    }
  };

  const renderStatusIcon = () => {
    switch (status) {
      case "imageExists":
      case "imageUploaded":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "uploading":
        return <Loader className="h-5 w-5 animate-spin text-blue-500" />;
      case "uploadFailed":
      case "uploadError":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "noImage":
      default:
        return <></>;
    }
  };

  return (
    // "  placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive flex field-sizing-content   w-full rounded-md border px-3 py-2 text-base    outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
    <div className="border-surface-4 bg-surface-1 flex w-full items-center justify-between rounded-md border px-3 py-1.5 shadow-xs dark:placeholder:text-slate-400">
      <div className="relative w-full">
        <input
          id={inputId}
          type="file"
          className="w-full rounded-md text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50 dark:ring-offset-slate-950"
          onChange={handleImageUpload}
          accept="image/*"
        />
        {status === "imageExists" && (
          <div className="dark:bg-surface-1 pointer-events-none absolute top-0 left-0 flex h-full w-full items-center gap-2 bg-white text-sm">
            <span className="font-medium">替換圖片</span>
            重新上傳即可替換原有圖片
          </div>
        )}
      </div>
      <div className="flex items-center space-x-2">{renderStatusIcon()}</div>
    </div>
  );
}
