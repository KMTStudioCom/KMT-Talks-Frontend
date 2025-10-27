import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Tutor } from "@/hooks/useAPI";
import { useTutors, useSearchTutors, useCreateTutor } from "@/hooks/useAPI";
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
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface TutorInputProps {
  tutors: Tutor[];
  setTutors?: (tutors: Tutor[]) => void;
}

const useTutorQueries = (searchQuery: string) => {
  const { data: allTutors } = useTutors();
  const { data: searchResults } = useSearchTutors(searchQuery);
  return { allTutors, searchResults };
};

export default function TutorInput({
  tutors,
  setTutors = () => {},
}: TutorInputProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { allTutors, searchResults } = useTutorQueries(searchQuery);
  const { mutateAsync: createTutor, isPending: isCreatingTutor } =
    useCreateTutor();

  const handleTutorToggle = (tutor: Tutor) => {
    if (tutor.id && !tutors.some((t) => t.id === tutor.id)) {
      setTutors([...tutors, tutor]);
    } else {
      setTutors(tutors.filter((t) => t.id !== tutor.id));
    }
  };

  const displayedTutors = Array.isArray(
    searchQuery && searchResults ? searchResults?.data : allTutors?.data,
  )
    ? searchQuery && searchResults
      ? searchResults?.data
      : allTutors?.data
    : [];

  const existsSameName = Array.isArray(displayedTutors)
    ? displayedTutors.some((t) => t.name === searchQuery)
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
            選擇講師
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="搜尋講師..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList className="max-h-[240px] overflow-auto">
              <CommandEmpty>
                {searchQuery !== "" ? (
                  <div className="space-y-2 p-3">
                    <div>找不到講師</div>
                    {!existsSameName && (
                      <Button
                        size="sm"
                        onClick={async () => {
                          try {
                            const created = (await createTutor({
                              name: searchQuery,
                              title: "",
                              description: "",
                              website: "",
                              avatar_uri: "",
                            } as any)) as unknown as Tutor;
                            setTutors([...tutors, created]);
                            setOpen(false);
                            setSearchQuery("");
                            toast.success("講師已建立並加入");
                          } catch {
                            toast.error("建立講師失敗");
                          }
                        }}
                        disabled={isCreatingTutor}
                      >
                        {isCreatingTutor
                          ? "建立中..."
                          : `建立「${searchQuery}」講師`}
                      </Button>
                    )}
                  </div>
                ) : (
                  "輸入關鍵字來搜尋"
                )}
              </CommandEmpty>
              {displayedTutors?.map((tutor) => {
                const selected = tutors.some((t) => t.id === tutor.id);
                return (
                  <CommandItem
                    key={tutor.id}
                    value={tutor.id?.toString() ?? tutor.name}
                    onSelect={() => handleTutorToggle(tutor)}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={tutor.avatar_uri}
                            alt={tutor.name}
                          />
                          <AvatarFallback>{tutor.name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <div className="font-medium">{tutor.name}</div>
                          {tutor.title && (
                            <div className="text-xs opacity-75">
                              {tutor.title}
                            </div>
                          )}
                        </div>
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
      {tutors?.map((tutor) => (
        <div
          key={tutor.id}
          className="bg-surface-1 border-surface-4 flex items-center gap-3 rounded-lg border px-4 py-2"
        >
          <Avatar className="size-10">
            <AvatarImage src={tutor.avatar_uri} alt={tutor.name} />
            <AvatarFallback>{tutor.name?.[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="font-medium">{tutor.name}</div>
            <div className="text-sm">{tutor.title}</div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => setTutors(tutors.filter((t) => t.id !== tutor.id))}
            >
              移除
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
