import { useId, type ComponentProps } from "react";
import { Field, inputClass } from "@/components/ui/field";
import { cn } from "@/lib/cn";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({
  label,
  hint,
  error,
  className,
  ...props
}: TextFieldProps) {
  const id = useId();
  const message = error ?? hint;

  return (
    <Field id={id} label={label} message={message} isError={Boolean(error)}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${id}-message` : undefined}
        className={cn(inputClass, className)}
        {...props}
      />
    </Field>
  );
}
