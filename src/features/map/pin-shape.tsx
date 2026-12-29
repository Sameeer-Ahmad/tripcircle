import { getDayColor, ideasDay } from "@/lib/trip-days";

export function PinShape({ dayNumber }: { dayNumber: number }) {
  return (
    <svg width="44" height="48" viewBox="0 0 44 48" aria-hidden>
      <path
        d="M22 48C14 36 6 30 6 19A16 16 0 0 1 38 19C38 30 30 36 22 48Z"
        fill={getDayColor(dayNumber)}
        stroke="white"
        strokeWidth="3"
      />
      <text
        x="22"
        y="25"
        textAnchor="middle"
        className="font-heading fill-white text-[17px] font-bold"
      >
        {dayNumber === ideasDay ? "+" : dayNumber}
      </text>
    </svg>
  );
}
