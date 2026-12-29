import type {
  ExpressionSpecification,
  FilterSpecification,
  LayerSpecification,
  RasterDEMSourceSpecification,
  StyleSpecification,
} from "maplibre-gl";

const heights: RasterDEMSourceSpecification = {
  type: "raster-dem",
  encoding: "terrarium",
  tileSize: 256,
  maxzoom: 12,
  tiles: [
    "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
  ],
  attribution: "Heights: Mapzen, AWS Open Data",
};

const placeName: ExpressionSpecification = [
  "coalesce",
  ["get", "name:en"],
  ["get", "name:latin"],
  ["get", "name"],
];

function hasClass(...names: string[]): ExpressionSpecification {
  return ["in", ["get", "class"], ["literal", names]];
}

function growWithZoom(...stops: number[]): ExpressionSpecification {
  return [
    "interpolate",
    ["exponential", 1.5],
    ["zoom"],
    ...stops,
  ] as unknown as ExpressionSpecification;
}

type AreaOptions = {
  id: string;
  layer: string;
  filter: FilterSpecification;
  color: string;
  opacity?: number;
  minzoom?: number;
};

function createArea({
  id,
  layer,
  filter,
  color,
  opacity = 1,
  minzoom = 0,
}: AreaOptions): LayerSpecification {
  return {
    id,
    type: "fill",
    source: "osm",
    "source-layer": layer,
    minzoom,
    filter,
    paint: { "fill-color": color, "fill-opacity": opacity },
  };
}

type LineOptions = {
  id: string;
  layer?: string;
  classes: string[];
  color: string;
  width: ExpressionSpecification;
  minzoom: number;
};

function createLine({
  id,
  layer = "transportation",
  classes,
  color,
  width,
  minzoom,
}: LineOptions): LayerSpecification {
  return {
    id,
    type: "line",
    source: "osm",
    "source-layer": layer,
    minzoom,
    filter: hasClass(...classes),
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": color, "line-width": width },
  };
}

type LabelOptions = {
  id: string;
  layer?: string;
  filter: FilterSpecification;
  size: number;
  font: string;
  color?: string;
  minzoom: number;
};

function createLabel({
  id,
  layer = "place",
  filter,
  size,
  font,
  color = "#23272e",
  minzoom,
}: LabelOptions): LayerSpecification {
  return {
    id,
    type: "symbol",
    source: "osm",
    "source-layer": layer,
    minzoom,
    filter,
    layout: {
      "text-field": placeName,
      "text-font": [font],
      "text-size": size,
      "text-max-width": 8,
      "text-padding": 6,
    },
    paint: {
      "text-color": color,
      "text-halo-color": "rgba(255,255,255,0.9)",
      "text-halo-width": 1.6,
    },
  };
}

const smallRoads = ["minor", "service", "tertiary"];
const mainRoads = ["motorway", "trunk", "primary", "secondary"];

export const firstLabelLayer = "villages";

export const mapStyle: StyleSpecification = {
  version: 8,
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: {
    osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
    heights,
    ground: heights,
  },
  sky: {
    "sky-color": "#bfe3f7",
    "horizon-color": "#ffffff",
    "fog-color": "#eef3ff",
    "sky-horizon-blend": 0.6,
    "horizon-fog-blend": 0.6,
    "fog-ground-blend": 0.8,
  },
  layers: [
    {
      id: "land",
      type: "background",
      paint: { "background-color": "#eceee2" },
    },
    {
      id: "height-colors",
      type: "color-relief",
      source: "heights",
      paint: {
        "color-relief-color": [
          "interpolate",
          ["linear"],
          ["elevation"],
          0,
          "#eeefe4",
          300,
          "#e6eada",
          900,
          "#d2dfc4",
          1800,
          "#b7cdb0",
          2700,
          "#a5bfa9",
          3300,
          "#c3ccd0",
          3800,
          "#e4e9ec",
          4400,
          "#ffffff",
        ],
      },
    },
    createArea({
      id: "forest",
      layer: "landcover",
      filter: hasClass("wood"),
      color: "#3f8f6c",
      opacity: 0.28,
    }),
    createArea({
      id: "ice",
      layer: "landcover",
      filter: hasClass("ice"),
      color: "#ffffff",
      opacity: 0.9,
    }),
    createArea({
      id: "towns-area",
      layer: "landuse",
      filter: hasClass("residential", "suburb", "neighbourhood"),
      color: "#f3ede4",
      opacity: 0.6,
    }),
    {
      id: "shadows",
      type: "hillshade",
      source: "heights",
      paint: {
        "hillshade-exaggeration": 0.45,
        "hillshade-shadow-color": "#56616e",
        "hillshade-highlight-color": "#ffffff",
        "hillshade-accent-color": "#7a8794",
      },
    },
    createArea({
      id: "water",
      layer: "water",
      filter: ["!=", ["get", "brunnel"], "tunnel"],
      color: "#a3cfe3",
    }),
    createLine({
      id: "rivers",
      layer: "waterway",
      classes: ["river"],
      color: "#a3cfe3",
      width: growWithZoom(6, 1, 10, 2.5, 15, 9),
      minzoom: 0,
    }),
    createLine({
      id: "streams",
      layer: "waterway",
      classes: ["stream", "canal"],
      color: "#a3cfe3",
      width: growWithZoom(12, 0.8, 16, 3),
      minzoom: 12,
    }),
    createLine({
      id: "paths",
      classes: ["path", "track"],
      color: "#f7ecd2",
      width: growWithZoom(13, 0.8, 17, 3),
      minzoom: 13,
    }),
    createLine({
      id: "streets-edge",
      classes: smallRoads,
      color: "#d5d2c6",
      width: growWithZoom(11, 0.8, 17, 11),
      minzoom: 11,
    }),
    createLine({
      id: "streets",
      classes: smallRoads,
      color: "#ffffff",
      width: growWithZoom(11, 0.4, 17, 8.5),
      minzoom: 11,
    }),
    createLine({
      id: "main-roads-edge",
      classes: mainRoads,
      color: "#d3c7ae",
      width: growWithZoom(6, 0.8, 11, 3.5, 17, 16),
      minzoom: 6,
    }),
    createLine({
      id: "main-roads",
      classes: mainRoads,
      color: "#fffaf0",
      width: growWithZoom(6, 0.4, 11, 2.2, 17, 13),
      minzoom: 6,
    }),
    createArea({
      id: "buildings",
      layer: "building",
      filter: ["has", "render_height"],
      color: "#e9e1d6",
      minzoom: 14,
    }),
    createLabel({
      id: firstLabelLayer,
      filter: hasClass("village", "hamlet", "suburb"),
      size: 13,
      font: "Noto Sans Regular",
      color: "#4c535e",
      minzoom: 10.5,
    }),
    createLabel({
      id: "towns",
      filter: hasClass("town"),
      size: 14,
      font: "Noto Sans Regular",
      minzoom: 7.5,
    }),
    createLabel({
      id: "cities",
      filter: hasClass("city"),
      size: 16,
      font: "Noto Sans Bold",
      minzoom: 4,
    }),
    createLabel({
      id: "peaks",
      layer: "mountain_peak",
      filter: ["has", "name"],
      size: 12,
      font: "Noto Sans Italic",
      color: "#56616e",
      minzoom: 9.5,
    }),
  ],
};
