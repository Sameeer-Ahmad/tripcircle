import {
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type SyntheticEvent,
} from "react";

export function closeDialog(element: Element | null) {
  element?.closest("dialog")?.close();
}

function isOutside(event: MouseEvent<HTMLDialogElement>) {
  const { target, currentTarget, clientX, clientY } = event;
  if (target !== currentTarget) return false;

  const { left, right, top, bottom } = currentTarget.getBoundingClientRect();
  return clientX < left || clientX > right || clientY < top || clientY > bottom;
}

export function useModal(onClose: () => void) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isPressedOutside = useRef(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    dialog?.querySelector("input")?.focus();
    return () => dialog?.close();
  }, []);

  function handleClose(event: SyntheticEvent<HTMLDialogElement>) {
    const isClosed = !event.currentTarget.open;
    if (isClosed) onClose();
  }

  function handlePointerDown(event: MouseEvent<HTMLDialogElement>) {
    isPressedOutside.current = isOutside(event);
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (isPressedOutside.current && isOutside(event))
      event.currentTarget.close();
  }

  return {
    ref: dialogRef,
    onClose: handleClose,
    onPointerDown: handlePointerDown,
    onClick: handleClick,
  };
}
