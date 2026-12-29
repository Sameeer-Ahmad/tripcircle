import { FileCheck, FileUp, X } from "lucide-react";
import { useId } from "react";
import { DropArea } from "@/components/ui/drop-area";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";

type FileFieldProps = {
  label: string;
  hint: string;
  error?: string;
  accept: string;
  chosen?: { name: string; note: string; removeLabel: string };
  onChoose: (file: File) => void;
  onRemove: () => void;
};

export function FileField({
  label,
  hint,
  error,
  accept,
  chosen,
  onChoose,
  onRemove,
}: FileFieldProps) {
  const id = useId();

  return (
    <Field id={id} label={label} message={error} isError>
      <DropArea
        id={id}
        icon={chosen ? FileCheck : FileUp}
        accept={accept}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-text ${id}-message`}
        onChoose={([file]) => onChoose(file)}
      >
        <div id={`${id}-text`} className="min-w-0 flex-1">
          <p className="truncate font-semibold">
            {chosen?.name ?? (
              <>
                Choose a file
                <span className="pointer-coarse:hidden"> or drop it here</span>
              </>
            )}
          </p>
          <p className="text-muted text-sm">{chosen?.note ?? hint}</p>
        </div>
        {chosen && (
          <IconButton
            label={chosen.removeLabel}
            icon={X}
            className="relative"
            onClick={onRemove}
          />
        )}
      </DropArea>
    </Field>
  );
}
