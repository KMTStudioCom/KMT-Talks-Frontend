"use client";
import { useCategories, useCreateCategory } from "@/hooks/useAPI";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useState } from "react";
import { toast } from "sonner";

interface Props {
  value?: number;
  onChange?: (value: number) => void;
}

export default function CategoryInput({ value = 0, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data: categories, refetch } = useCategories(1, 100);
  const { mutateAsync: createCategory, isPending: isCreatingCategory } = useCreateCategory();

  const selectedCategory = categories?.data?.find(
    (category) => category.id === value,
  );

  const filteredCategories = categories?.data?.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selectedCategory ? selectedCategory.name : "選擇分類"}
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="搜尋分類..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className="max-h-[200px] overflow-auto">
            <CommandEmpty>
              {search !== "" ? (
                <div className="space-y-2 p-3">
                  <div>找不到分類</div>
                  <Button
                    size="sm"
                    onClick={async () => {
                      try {
                        const created = await createCategory({
                          name: search,
                          description: null,
                          icon_uri: null,
                        });
                        toast.success("分類已建立並選取");
                        await refetch();
                        onChange?.((created as any).id);
                        setOpen(false);
                        setSearch("");
                      } catch (e) {
                        toast.error("建立分類失敗");
                      }
                    }}
                    disabled={isCreatingCategory}
                  >
                    {isCreatingCategory ? "建立中..." : `建立「${search}」分類`}
                  </Button>
                </div>
              ) : (
                "輸入關鍵字來搜尋"
              )}
            </CommandEmpty>
            {filteredCategories?.map((category) => (
              <CommandItem
                key={category.id}
                value={category.id.toString()}
                onSelect={() => {
                  onChange?.(category.id);
                  setOpen(false);
                }}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <div className="font-medium">{category.name}</div>
                    {category.description && (
                      <div className="text-xs opacity-75">
                        {category.description}
                      </div>
                    )}
                  </div>
                  <Check
                    className={cn(
                      "size-4",
                      value === category.id ? "opacity-100" : "opacity-0",
                    )}
                  />
                </div>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
