import { getPasswordStrength } from "@/features/auth/password-strength";
import { cn } from "@/lib/cn";

const bars = [1, 2, 3];

const looks = {
  Weak: { fullBars: 1, color: "bg-danger" },
  Good: { fullBars: 2, color: "bg-sun" },
  Strong: { fullBars: 3, color: "bg-online" },
};

export function StrengthBars({ password }: { password: string }) {
  const strength = password ? getPasswordStrength(password) : undefined;
  const look = strength && looks[strength];

  return (
    <div className="flex h-5 items-center gap-1.5">
      {bars.map((bar) => (
        <span
          key={bar}
          className={cn(
            "bg-line h-1.5 flex-1 rounded-full",
            look && bar <= look.fullBars && look.color,
          )}
        />
      ))}
      <p role="status" className="w-14 text-right text-sm font-semibold">
        {strength && <span className="sr-only">Password strength: </span>}
        {strength}
      </p>
    </div>
  );
}
