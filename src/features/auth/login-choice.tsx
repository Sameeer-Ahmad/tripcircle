import Link from "next/link";
import { getButtonClass } from "@/components/ui/button";
import { addNextPath } from "@/features/auth/next-path";

type LoginChoiceProps = { reason: string; nextPath: string };

export function LoginChoice({ reason, nextPath }: LoginChoiceProps) {
  return (
    <div className="grid gap-3">
      <p className="mb-2 text-lg font-semibold">{reason}</p>
      <Link
        href={addNextPath("/signup", nextPath)}
        className={getButtonClass("light")}
      >
        Create account
      </Link>
      <Link
        href={addNextPath("/login", nextPath)}
        className={getButtonClass("outline")}
      >
        Log in
      </Link>
    </div>
  );
}
