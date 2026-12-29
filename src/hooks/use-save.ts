import { unstable_rethrow } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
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
  const isOnScreen = useRef(false);

  useEffect(() => {
    isOnScreen.current = true;
    return () => {
      isOnScreen.current = false;
    };
  }, []);

  function showProblem(message: string) {
    showToast({ message, isError: true });
  }

  function save(
    change: () => SaveResult,
    { onSaved, onProblem = showProblem }: SaveOptions = {},
  ) {
    startTransition(async () => {
      const problem = await change().catch((error) => {
        unstable_rethrow(error);
        return connectionProblem;
      });
      if (!problem) onSaved?.();
      else if (isOnScreen.current) onProblem(problem);
      else showProblem(problem);
    });
  }

  return { isSaving, save };
}
