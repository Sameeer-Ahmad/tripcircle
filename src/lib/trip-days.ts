const dayColors = ["#c9341a", "#4a3fb5", "#0f5f99", "#0b6e61", "#a8326e"];

export function getDayColor(dayNumber: number) {
  return dayColors[(dayNumber - 1) % dayColors.length];
}
