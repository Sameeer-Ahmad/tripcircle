import { useEffect, useState } from "react";

export function useLatest<Value>(newValue: Promise<Value> | undefined) {
  const [value, setValue] = useState<Value>();

  useEffect(() => {
    let isOutdated = false;
    newValue?.then(
      (value) => {
        if (!isOutdated) setValue(value);
      },
      () => {},
    );
    return () => {
      isOutdated = true;
    };
  }, [newValue]);

  return value;
}
