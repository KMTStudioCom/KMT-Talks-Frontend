import { useState } from "react";
import type { Tag } from "@/hooks/useAPI";
import { useTags, useSearchTags, useCreateTag } from "@/hooks/useAPI";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface TagInputProps {
  tags: Tag[];
  setTags?: (tags: Tag[]) => void;
}

const useTagQueries = (searchQuery: string) => {
  const { data: allTags } = useTags();
  const { data: searchResults } = useSearchTags(searchQuery);
  return { allTags, searchResults };
};

export default function TagInput({ tags, setTags = () => {} }: TagInputProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { mutateAsync: createTag, isPending: isCreatingTag } = useCreateTag();

  const { allTags, searchResults } = useTagQueries(searchQuery);

  const toggleTagSelect = (tag: Tag) => {
    const existingIndex = tags.findIndex((t) => t.name === tag.name);
    if (existingIndex === -1) {
      setTags([...tags, tag]);
    } else {
      setTags(tags.filter((_, i) => i !== existingIndex));
    }
  };

  const displayedTags = Array.isArray(
    searchQuery && searchResults ? searchResults?.data : allTags?.data,
  )
    ? searchQuery && searchResults
      ? searchResults?.data
      : allTags?.data
    : [];

  const existsSameName = Array.isArray(displayedTags)
    ? displayedTags.some((t) => t.name === searchQuery)
    : false;

  return (
    <div className="flex flex-col gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            選擇標籤
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="搜尋標籤..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList className="max-h-[240px] overflow-auto">
              <CommandEmpty>
                {searchQuery !== "" ? (
                  <div className="space-y-2 p-3">
                    <div>找不到標籤</div>
                    {!existsSameName && (
                      <Button
                        size="sm"
                        onClick={async () => {
                          try {
                            const created = (await createTag({
                              name: searchQuery,
                              description: "",
                            } as any)) as unknown as Tag;
                            setTags([...tags, created]);
                            setOpen(false);
                            setSearchQuery("");
                            toast.success("標籤已建立並加入");
                          } catch {
                            toast.error("建立標籤失敗");
                          }
                        }}
                        disabled={isCreatingTag}
                      >
                        {isCreatingTag
                          ? "建立中..."
                          : `建立「${searchQuery}」標籤`}
                      </Button>
                    )}
                  </div>
                ) : (
                  "輸入關鍵字來搜尋"
                )}
              </CommandEmpty>
              {displayedTags?.map((tag) => {
                const selected =
                  tags.findIndex((t) => t.name === tag.name) !== -1;
                return (
                  <CommandItem
                    key={tag.id}
                    value={tag.id?.toString() ?? tag.name}
                    onSelect={() => toggleTagSelect(tag)}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <div className="font-medium">{tag.name}</div>
                        {tag.description && (
                          <div className="text-xs opacity-75">
                            {tag.description}
                          </div>
                        )}
                      </div>
                      <Check
                        className={cn(
                          "size-4",
                          selected ? "opacity-100" : "opacity-0",
                        )}
                      />
                    </div>
                  </CommandItem>
                );
              })}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {tags?.map((tag, index) => (
        <div
          key={index}
          className="bg-surface-1 border-surface-4 flex items-center gap-2 rounded-lg border px-4 py-2"
        >
          <div className="flex-1">
            <div className="font-medium">#{tag.name}</div>
            {tag.description && (
              <div className="text-sm">{tag.description}</div>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleTagSelect(tag)}
            className="text-muted-foreground"
          >
            移除
          </Button>
        </div>
      ))}
    </div>
  );
}
