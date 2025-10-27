"use client";
import { useSearchUsers } from "@/hooks/useAPI";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Props {
  value?: string;
  onChange?: (value: string) => void;
}

export default function UserPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data: searchResults, isPending } = useSearchUsers(search);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {value
            ? searchResults?.data?.find((user) => user.uid === value)?.name ||
              value
            : "選擇使用者"}
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="搜尋使用者..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className="max-h-[200px] overflow-auto">
            <CommandEmpty>
              {isPending && search !== ""
                ? "搜尋中⋯"
                : search !== ""
                  ? "找不到使用者"
                  : "輸入關鍵字來搜尋"}
            </CommandEmpty>
            {searchResults?.data?.map((user) => (
              <CommandItem
                key={user.uid}
                value={user.uid}
                onSelect={(currentValue) => {
                  onChange?.(currentValue);
                  setOpen(false);
                }}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Avatar className="size-5">
                      <AvatarImage src={user.avatar_uri} />
                      <AvatarFallback>{user.name.slice(0, 1)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <div className="font-semibold">{user.name}</div>
                      <div className="text-xs opacity-75">{user.email}</div>
                    </div>
                  </div>
                  <Check
                    className={cn(
                      "size-4",
                      value === user.uid ? "opacity-100" : "opacity-0",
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
