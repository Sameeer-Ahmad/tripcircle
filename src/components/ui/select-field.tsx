import { ChevronDown } from "lucide-react";
import { useId, type ComponentProps } from "react";
import { Field, inputClass } from "@/components/ui/field";
import { cn } from "@/lib/cn";

type SelectFieldProps = ComponentProps<"select"> & { label: string };

export function SelectField({ label, className, ...props }: SelectFieldProps) {
  const id = useId();

  return (
    <Field id={id} label={label}>
      <div className="relative">
        <select
          id={id}
          className={cn(
            inputClass,
            "select-list hover:border-ink peer cursor-pointer pr-11",
            className,
          )}
          {...props}
        />
        <ChevronDown
          className="text-muted pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2 transition peer-open:rotate-180 motion-reduce:transition-none"
          aria-hidden
        />
      </div>
    </Field>
  );
}
