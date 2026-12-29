import { useEffect, useRef } from "react";

export function useFocusWrongField(problems: object) {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [problems]);

  return formRef;
}
