import {
  BedDouble,
  Camera,
  Landmark,
  MapPin,
  ShoppingBag,
  Snowflake,
  TreePalm,
  TreePine,
  UtensilsCrossed,
} from "lucide-react";

const placeKinds = {
  sight: { label: "Something to see", icon: Camera, color: "#8a5a2b" },
  food: { label: "Food and drinks", icon: UtensilsCrossed, color: "#c04a1d" },
  stay: { label: "Place to stay", icon: BedDouble, color: "#5b4bb0" },
  temple: {
    label: "Temple, mosque or church",
    icon: Landmark,
    color: "#a8326e",
  },
  nature: { label: "Nature", icon: TreePine, color: "#2f7d4f" },
  beach: { label: "Beach", icon: TreePalm, color: "#0e7c8b" },
  snow: { label: "Snow", icon: Snowflake, color: "#3f74a8" },
  shop: { label: "Shopping", icon: ShoppingBag, color: "#8f6400" },
  other: { label: "Something else", icon: MapPin, color: "#5f6672" },
};

export type PlaceKind = keyof typeof placeKinds;

export const placeKindNames = Object.keys(placeKinds) as PlaceKind[];

const kindsByCategory: [string, PlaceKind][] = [
  ["catering", "food"],
  ["accommodation", "stay"],
  ["religion", "temple"],
  ["tourism.sights.place_of_worship", "temple"],
  ["beach", "beach"],
  ["ski", "snow"],
  ["natural", "nature"],
  ["leisure.park", "nature"],
  ["national_park", "nature"],
  ["commercial", "shop"],
  ["tourism", "sight"],
  ["heritage", "sight"],
  ["entertainment", "sight"],
];

export function getKindLabel(kind: PlaceKind) {
  return placeKinds[kind].label;
}

export function getKindLook(kind: string) {
  return placeKinds[kind as PlaceKind] ?? placeKinds.other;
}

const templeWords = /temple|mandir|mosque|masjid|church|gurudwara|monastery/i;

export function guessKind(name: string, category = ""): PlaceKind {
  const match = kindsByCategory.find(([start]) => category.startsWith(start));
  if (match) return match[1];
  return templeWords.test(name) ? "temple" : "other";
}
