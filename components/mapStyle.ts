import type { StyleSpecification, LayerSpecification } from "maplibre-gl";

/** Every theme recolors the same OpenFreeMap base with these tokens. */
export type MapPalette = {
  paper: string;
  water: string;
  park: string;
  building: string;
  buildingLine?: string;
  road: string;
  roadMajor: string;
  casing: string;
  rail: string;
  label: string;
  labelHalo: string;
  /** label font stack available on the OpenFreeMap glyph server */
  font?: string[];
  /** show street names at all (some themes look better bare) */
  streetLabels?: boolean;
};

const BASE = "https://tiles.openfreemap.org/styles/positron";
let baseCache: Promise<StyleSpecification> | null = null;

function loadBase() {
  baseCache ??= fetch(BASE).then((r) => r.json());
  return baseCache;
}

// city-level labels ("New York") just get in the way at neighborhood zoom
const DROP = /shield|boundary|aeroway|airport|label_country|label_state|label_city|ice_shelf|glacier|wood|tunnel_motorway/;

export async function buildMapStyle(p: MapPalette): Promise<StyleSpecification> {
  const base = structuredClone(await loadBase());
  const font = p.font ?? ["Noto Sans Regular"];
  const layers: LayerSpecification[] = [];

  for (const layer of base.layers) {
    const id = layer.id;
    if (DROP.test(id)) continue;
    const l = layer as LayerSpecification & { paint?: Record<string, unknown>; layout?: Record<string, unknown> };
    l.paint ??= {};

    if (l.type === "background") l.paint["background-color"] = p.paper;
    else if (id === "park") l.paint["fill-color"] = p.park;
    else if (id === "water") l.paint["fill-color"] = p.water;
    else if (id === "waterway") l.paint["line-color"] = p.water;
    else if (id === "landuse_residential") {
      l.paint["fill-color"] = p.paper;
      l.paint["fill-opacity"] = 1;
    } else if (id === "building") {
      l.paint["fill-color"] = p.building;
      l.paint["fill-outline-color"] = p.buildingLine ?? p.building;
    } else if (id.startsWith("road_")) {
      if (l.type === "fill") l.paint["fill-color"] = p.paper;
      else l.paint["line-color"] = p.road;
    } else if (id.startsWith("highway") && l.type === "line") {
      const casing = id.includes("casing");
      const major = id.includes("major") || id.includes("motorway");
      l.paint["line-color"] = casing ? p.casing : major ? p.roadMajor : p.road;
      if ("line-opacity" in l.paint) l.paint["line-opacity"] = 1;
      delete l.paint["line-dasharray"];
    } else if (id.startsWith("railway")) {
      l.paint["line-color"] = p.rail;
    } else if (l.type === "symbol") {
      const isStreet = id.startsWith("highway-name");
      if (isStreet && p.streetLabels === false) continue;
      l.paint["text-color"] = p.label;
      l.paint["text-halo-color"] = p.labelHalo;
      l.paint["text-halo-width"] = 1.4;
      l.paint["text-halo-blur"] = 0;
      l.layout ??= {};
      l.layout["text-font"] = font;
      if (isStreet) {
        l.layout["text-transform"] = "uppercase";
        l.layout["text-letter-spacing"] = 0.08;
      }
    }
    layers.push(l);
  }

  base.layers = layers;
  // drop the shaded-relief raster source; flat print look only
  delete (base.sources as Record<string, unknown>)["ne2_shaded"];
  return base;
}
