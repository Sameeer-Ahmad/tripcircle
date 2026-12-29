import { Search } from "lucide-react";
import Form from "next/form";
import { getButtonClass } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { cn } from "@/lib/cn";

export const maxSearchLength = 60;

export function SearchForm({ search }: { search: string }) {
  return (
    <Form action="/explore" role="search" className="flex max-w-xl gap-2">
      <input
        type="search"
        name="search"
        aria-label="Search for a trip or a place"
        placeholder="Goa, Hawa Mahal..."
        maxLength={maxSearchLength}
        defaultValue={search}
        className={cn(
          inputClass,
          "border-ink flex-1 rounded-full border-2 px-5",
        )}
      />
      <button type="submit" className={getButtonClass("dark")}>
        <Search className="size-5" aria-hidden />
        Search
      </button>
    </Form>
  );
}
