import Link from "next/link";
import { getButtonClass } from "@/components/ui/button";

export function StartLink() {
  return (
    <Link href="/signup" className={getButtonClass("sun")}>
      Start a trip
    </Link>
  );
}
