"use client";

import React from "react";
import { useState, useEffect } from "react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import {
  Bold,
  Italic,
  Strikethrough,
  Heading,
  List,
  ListOrdered,
  Quote,
  SeparatorHorizontal,
  Link as LinkIcon,
  ExternalLink,
  Unlink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import TurndownService from "turndown";
import { marked } from "marked";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

interface MenuButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isActive?: boolean;
  children: React.ReactNode;
}

const turndownService = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  emDelimiter: "*",
});

const MenuButton = React.forwardRef<HTMLButtonElement, MenuButtonProps>(
  ({ onClick, isActive, children, className, ...props }, ref) => (
    <button
      ref={ref}
      onClick={onClick}
      className={cn(
        "rounded-sm p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
        isActive &&
          "bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-50",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
);
MenuButton.displayName = "MenuButton";

const Tiptap = ({ value = "", onChange, placeholder }: MarkdownEditorProps) => {
  const [url, setUrl] = useState<string>("");

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-primary underline underline-offset-4",
        },
      }),
      Placeholder.configure({
        placeholder: placeholder || "輸入內容...",
      }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class:
          "prose focus:outline-hidden bg-surface-1 min-h-[80px] w-full rounded-md border border-surface-4 px-4 py-3 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-hidden focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:ring-offset-[#191725] dark:placeholder:text-slate-400 text-current  max-w-full",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const markdown = turndownService.turndown(html);
      onChange(markdown);
    },
    // Disable immediate rendering to prevent SSR issues
    immediatelyRender: false,
  });

  useEffect(() => {
    if (editor && value) {
      const html = marked.parse(value);
      editor.commands.setContent(html);
    }
  }, [editor, value]);

  const setLink = () => {
    if (!url) {
      editor?.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      ?.chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url })
      .run();
  };

  const removeLink = () => {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    setUrl("");
  };

  return (
    <>
      {editor && (
        <BubbleMenu
          className="border-surface-4 bg-surface-1 flex flex-wrap gap-1 overflow-hidden rounded-lg border p-1 shadow-md"
          editor={editor}
        >
          <div className="flex">
            <MenuButton
              onClick={() => editor.chain().focus().toggleBold().run()}
              isActive={editor.isActive("bold")}
            >
              <Bold size={16} />
            </MenuButton>
            <MenuButton
              onClick={() => editor.chain().focus().toggleItalic().run()}
              isActive={editor.isActive("italic")}
            >
              <Italic size={16} />
            </MenuButton>
            <MenuButton
              onClick={() => editor.chain().focus().toggleStrike().run()}
              isActive={editor.isActive("strike")}
            >
              <Strikethrough size={16} />
            </MenuButton>
            <Popover
              onOpenChange={(open) => {
                if (open) {
                  // 當 Popover 開啟時，設定現有的連結 URL
                  const href = editor.getAttributes("link").href;
                  setUrl(href || "");
                }
              }}
            >
              <PopoverTrigger asChild>
                <MenuButton isActive={editor.isActive("link")}>
                  <LinkIcon size={16} />
                </MenuButton>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ExternalLink className="h-4 w-4" />
                      <span className="text-sm font-medium">新增連結</span>
                    </div>
                    {editor.isActive("link") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={removeLink}
                        className="h-8 px-2 text-red-500 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950"
                      >
                        <Unlink className="mr-2 h-4 w-4" />
                        移除連結
                      </Button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="https://example.com"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                    <Button onClick={setLink}>
                      {editor.isActive("link") ? "更新" : "新增"}
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="mx-1 my-1 w-px bg-slate-200 dark:bg-white/25" />

          <div className="flex">
            <MenuButton
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 3 }).run()
              }
              isActive={editor.isActive("heading", { level: 3 })}
            >
              <Heading size={16} />
            </MenuButton>
            <MenuButton
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              isActive={editor.isActive("bulletList")}
            >
              <List size={16} />
            </MenuButton>
            <MenuButton
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              isActive={editor.isActive("orderedList")}
            >
              <ListOrdered size={16} />
            </MenuButton>
            <MenuButton
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              isActive={editor.isActive("blockquote")}
            >
              <Quote size={16} />
            </MenuButton>
            <MenuButton
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
            >
              <SeparatorHorizontal size={16} />
            </MenuButton>
          </div>
        </BubbleMenu>
      )}

      <EditorContent editor={editor} />
    </>
  );
};

export default Tiptap;
