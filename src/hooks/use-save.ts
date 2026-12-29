import { useTransition } from "react";
import { useToast } from "@/hooks/use-toast";
import { connectionProblem } from "@/lib/text";

export type SaveResult = Promise<string | undefined>;

type SaveOptions = {
  onSaved?: () => void;
  onProblem?: (problem: string) => void;
};

export function useSave() {
  const showToast = useToast();
  const [isSaving, startTransition] = useTransition();

  function showProblem(message: string) {
    showToast({ message, isError: true });
  }

  function save(
    change: () => SaveResult,
    { onSaved, onProblem = showProblem }: SaveOptions = {},
  ) {
    startTransition(async () => {
      const problem = await change().catch(() => connectionProblem);
      if (problem) onProblem(problem);
      else onSaved?.();
    });
  }

  return { isSaving, save };
}
