const personColors = [
  "#c9341a",
  "#4a3fb5",
  "#0f5f99",
  "#0b6e61",
  "#a8326e",
  "#565b7d",
];

export function getPersonColor(index: number) {
  return personColors[index % personColors.length];
}

export function joinNames(names: string[]) {
  return new Intl.ListFormat("en-GB").format(names);
}

export function getInitial(name: string) {
  return [...name][0];
}
