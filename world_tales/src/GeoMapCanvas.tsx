import React, { useMemo } from "react";
import { Img, staticFile } from "remotion";
import { geoBounds, geoGraticule10, geoMercator, geoPath } from "d3-geo";
import { feature, merge } from "topojson-client";
import worldAtlas10m from "world-atlas/countries-10m.json";
import worldAtlas50m from "world-atlas/countries-50m.json";
import mapBounds from "./map_bounds.json";
import majorRivers from "./major_rivers.json";

export interface CountryHighlight {
  ids: string[];
  fill: string;
  stroke?: string;
  glow?: boolean;
  opacity?: number;
  /** When true, merges adjacent territories via `topojson.merge` so internal modern borders disappear! */
  merge?: boolean;
  /** Optional `[lonMin, latMin, lonMax, latMax]` filter so overseas territories on other continents aren't colored! */
  clipBbox?: [number, number, number, number];
}

export interface MapTerritoryLabel {
  lon: number;
  lat: number;
  text: string;
  subtext?: string;
  color?: string;
  size?: number;
  rotateDeg?: number;
}

interface GeoMapCanvasProps {
  centerLon: number;
  centerLat: number;
  scale: number;
  pitchDeg?: number;
  theme?: "vintage" | "satellite";
  highlights?: CountryHighlight[];
  territoryLabels?: MapTerritoryLabel[];
  renderCustomSvg?: (ctx: {
    pathGen: any;
    projection: any;
    worldFeatures: any[];
    worldFeatures10m: any[];
  }) => React.ReactNode;
  children?: (project: (lon: number, lat: number) => [number, number]) => React.ReactNode;
}

export const COUNTRY_IDS = {
  AUSTRIA_HUNGARY_1914: ["040", "348", "203", "703", "705", "191"],
  BOSNIA: ["070"],
  SERBIA: ["688"],
  GERMANY: ["276"],
  POLAND: ["616"],
  SWEDEN: ["752"],
  FINLAND: ["246"],
  NORWAY: ["578"],
  UKRAINE: ["804"],
  BELARUS: ["112"],
  KAZAKHSTAN: ["398"],
  UZBEKISTAN: ["860"],
  TURKMENISTAN: ["795"],
  RUSSIA_1914: ["643", "804", "112"],
  USSR: ["643", "804", "112", "398", "860", "795", "417", "762", "051", "031", "268", "233", "428", "440", "498"],
  FRANCE: ["250"],
  BELGIUM: ["056"],
  BRITAIN_1914: ["826", "372"],
  ITALY: ["380"],
  OTTOMAN: ["792"],
  TURKEY: ["792"],
  CUBA: ["192"],
  USA: ["840"],
  CANADA: ["124"],
  MEXICO: ["484"],
  SPAIN: ["724"],
  PORTUGAL: ["620"],
  NETHERLANDS: ["528"],
  CHINA: ["156"],
  TAIWAN: ["158"],
  THAILAND: ["764"],
  MYANMAR: ["104"],
  VIETNAM: ["704"],
  CAMBODIA: ["116"],
  LAOS: ["418"],
  MALAYSIA: ["458"],
  AUSTRALIA: ["036"],
  INDIA_SINGLE: ["356"],
  BRITISH_BURMA_INDIA: ["356", "104", "050"],
  BRITISH_MALAYA: ["458", "702"],
  FRENCH_INDOCHINA: ["704", "116", "418"],
  INDONESIA: ["360"],
  PHILIPPINES: ["608"],
  JAPAN: ["392"],
  NORTH_KOREA: ["408"],
  SOUTH_KOREA: ["410"],
  KOREA_UNIFIED: ["408", "410"],
  LOCKDOWN_WORLD_WAVE: [
    "156",
    "764",
    "392",
    "410",
    "380",
    "724",
    "250",
    "276",
    "826",
    "840",
    "124",
    "076",
    "356",
    "036",
    "643",
    "710",
    "484",
    "032",
  ],
  BRAZIL: ["076"],
  INDIA: ["356"],
  SOUTH_AMERICA_SPANISH: ["032", "152", "604", "170", "862", "068", "218", "600", "858"],
  HAITI: ["332"],
  DOMINICAN_REP: ["214"],
  COLOMBIA: ["170"],
  PANAMA: ["591"],
  EGYPT: ["818"],
  BRITISH_EMPIRE_WORLD: ["826", "372", "124", "356", "036", "710"],
  ALLIES_WORLD: ["250", "643", "804", "112", "688", "056", "380", "392", "840"],
  CENTRAL_WORLD: ["276", "040", "348", "203", "703", "705", "191", "070", "792", "100"],
  NORTH_AMERICA_CLIP: ["124", "840", "484", "084", "320", "340", "222", "558", "188", "591"],
};

// Filter polygon rings by geographic bounding box `[lonMin, latMin, lonMax, latMax]`
export function filterGeometryByBbox(geom: any, bbox?: [number, number, number, number]): any {
  if (!geom || !bbox) return geom;
  const [lonMin, latMin, lonMax, latMax] = bbox;
  const ringInBbox = (ring: [number, number][]) => {
    if (!ring || !ring.length) return false;
    let sx = 0;
    let sy = 0;
    const step = Math.max(1, Math.floor(ring.length / 8));
    let n = 0;
    for (let i = 0; i < ring.length; i += step) {
      sx += ring[i][0];
      sy += ring[i][1];
      n++;
    }
    const cx = sx / n;
    const cy = sy / n;
    return cx >= lonMin && cx <= lonMax && cy >= latMin && cy <= latMax;
  };

  if (geom.type === "Polygon") {
    return ringInBbox(geom.coordinates?.[0]) ? geom : null;
  }
  if (geom.type === "MultiPolygon") {
    const kept = geom.coordinates.filter((poly: any) => ringInBbox(poly?.[0]));
    if (!kept.length) return null;
    return { type: "MultiPolygon", coordinates: kept };
  }
  return geom;
}

// Helper to merge multiple 1:10m countries into ONE seamless coastline polygon without internal borders!
export function getMerged10mGeometry(
  ids: string[],
  clipBbox?: [number, number, number, number]
): any {
  const idSet = new Set(ids);
  const rawGeoms = ((worldAtlas10m as any).objects.countries.geometries || []).filter((g: any) =>
    idSet.has(String(g.id || ""))
  );
  if (!rawGeoms.length) return null;
  const merged = merge(worldAtlas10m as any, rawGeoms);
  return filterGeometryByBbox(merged, clipBbox);
}

const WORLD_FEATURES_50M: any[] = (() => {
  const fc: any = feature(worldAtlas50m as any, (worldAtlas50m as any).objects.countries);
  return fc.features.map((f: any) => ({ ...f, _bounds: geoBounds(f) }));
})();

const WORLD_FEATURES_10M: any[] = (() => {
  const fc: any = feature(worldAtlas10m as any, (worldAtlas10m as any).objects.countries);
  return fc.features.map((f: any) => ({ ...f, _bounds: geoBounds(f) }));
})();

const FEATURES_10M_BY_ID: Map<string, any[]> = (() => {
  const m = new Map<string, any[]>();
  for (const f of WORLD_FEATURES_10M) {
    const id = String(f.id || "");
    const arr = m.get(id) || [];
    arr.push(f);
    m.set(id, arr);
  }
  return m;
})();

const RIVER_FEATURES: any[] = (majorRivers as any).features || [];
const GRATICULE = geoGraticule10();

const FEATHER_MASK =
  "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 4%, black 96%, transparent 100%)";

export const GeoMapCanvas: React.FC<GeoMapCanvasProps> = ({
  centerLon,
  centerLat,
  scale,
  pitchDeg = 9,
  theme = "vintage",
  highlights = [],
  territoryLabels = [],
  renderCustomSvg,
  children,
}) => {
  const projection = useMemo(() => {
    return geoMercator()
      .center([centerLon, centerLat])
      .scale(scale)
      .translate([540 + 120, 880 + 120]);
  }, [centerLon, centerLat, scale]);

  const pathGen = useMemo(() => geoPath().projection(projection), [projection]);
  const graticulePath = useMemo(() => pathGen(GRATICULE) || "", [pathGen]);

  // Compute approximate visible geographic bounds for fast background border culling
  const viewGeoWindow = useMemo(() => {
    if (scale < 420) return null; // Global view -> keep all
    const topLeft = projection.invert ? projection.invert([-80, -80]) : null;
    const botRight = projection.invert ? projection.invert([1400, 2240]) : null;
    if (!topLeft || !botRight) return null;
    return {
      lonMin: Math.min(topLeft[0], botRight[0]) - 8,
      lonMax: Math.max(topLeft[0], botRight[0]) + 8,
      latMin: Math.min(topLeft[1], botRight[1]) - 8,
      latMax: Math.max(topLeft[1], botRight[1]) + 8,
    };
  }, [projection, scale]);

  const riverPaths = useMemo(() => {
    if (scale <= 650) return [];
    return RIVER_FEATURES.map((rf) => pathGen(rf)).filter(Boolean) as string[];
  }, [pathGen, scale]);

  const highlightedIdSet = useMemo(() => {
    const s = new Set<string>();
    for (const h of highlights) {
      for (const id of h.ids) s.add(id);
    }
    return s;
  }, [highlights]);

  // Build ultra-precise 1:10m SVG paths for EVERY highlighted territory/union!
  const renderedHighlights = useMemo(() => {
    const out: {
      key: string;
      d: string;
      fill: string;
      stroke: string;
      glow: boolean;
      opacity: number;
    }[] = [];

    highlights.forEach((h, hIdx) => {
      if (h.merge && h.ids.length > 1) {
        const mergedGeom = getMerged10mGeometry(h.ids, h.clipBbox);
        if (mergedGeom) {
          const d = pathGen(mergedGeom);
          if (d) {
            out.push({
              key: `hl-merged-${hIdx}-${h.ids.join("_")}`,
              d,
              fill: h.fill,
              stroke: h.stroke || "#181310",
              glow: Boolean(h.glow),
              opacity: h.opacity ?? 1,
            });
          }
        }
        return;
      }

      for (const id of h.ids) {
        const feats = FEATURES_10M_BY_ID.get(id) || [];
        feats.forEach((f, fIdx) => {
          const geom = h.clipBbox ? filterGeometryByBbox(f.geometry, h.clipBbox) : f.geometry;
          if (!geom) return;
          const d = pathGen(geom);
          if (!d) return;
          out.push({
            key: `hl-10m-${hIdx}-${id}-${fIdx}`,
            d,
            fill: h.fill,
            stroke: h.stroke || "#181310",
            glow: Boolean(h.glow),
            opacity: h.opacity ?? 1,
          });
        });
      }
    });

    return out;
  }, [highlights, pathGen]);

  // Background country borders: use crisp 1:10m when zoomed in (scale >= 450), 50m when global
  const backgroundBorderPaths = useMemo(() => {
    const sourceFeats = scale >= 450 ? WORLD_FEATURES_10M : WORLD_FEATURES_50M;
    const paths: string[] = [];
    for (const feat of sourceFeats) {
      const id = String(feat.id || "");
      if (highlightedIdSet.has(id)) continue;
      if (viewGeoWindow && feat._bounds) {
        const [[fLonMin, fLatMin], [fLonMax, fLatMax]] = feat._bounds;
        if (
          fLonMax < viewGeoWindow.lonMin &&
          fLonMin > -175 &&
          fLonMax < 175
        ) {
          continue;
        }
        if (
          fLonMin > viewGeoWindow.lonMax ||
          fLatMax < viewGeoWindow.latMin ||
          fLatMin > viewGeoWindow.latMax
        ) {
          continue;
        }
      }
      const d = pathGen(feat);
      if (d) paths.push(d);
    }
    return paths;
  }, [scale, highlightedIdSet, viewGeoWindow, pathGen]);

  const projectBounds = (b: { lonMin: number; latMax: number; lonMax: number; latMin: number }) => {
    const p0 = projection([b.lonMin, b.latMax]) || [0, 0];
    const p1 = projection([b.lonMax, b.latMin]) || [0, 0];
    return { left: p0[0], top: p0[1], width: p1[0] - p0[0], height: p1[1] - p0[1] };
  };

  const worldRect = useMemo(() => projectBounds(mapBounds.world), [projection]);
  const europeRect = useMemo(() => projectBounds(mapBounds.europe), [projection]);
  const americasRect = useMemo(
    () => ((mapBounds as any).americas ? projectBounds((mapBounds as any).americas) : null),
    [projection]
  );
  const southAmericaRect = useMemo(
    () => ((mapBounds as any).south_america ? projectBounds((mapBounds as any).south_america) : null),
    [projection]
  );
  const haitiRect = useMemo(
    () => ((mapBounds as any).haiti ? projectBounds((mapBounds as any).haiti) : null),
    [projection]
  );
  const hollandRect = useMemo(
    () => ((mapBounds as any).holland ? projectBounds((mapBounds as any).holland) : null),
    [projection]
  );
  const eastAsiaRect = useMemo(
    () => ((mapBounds as any).east_asia ? projectBounds((mapBounds as any).east_asia) : null),
    [projection]
  );
  const koreaRect = useMemo(
    () => ((mapBounds as any).korea ? projectBounds((mapBounds as any).korea) : null),
    [projection]
  );
  const caribbeanRect = useMemo(
    () => ((mapBounds as any).caribbean ? projectBounds((mapBounds as any).caribbean) : null),
    [projection]
  );
  const indochinaRect = useMemo(
    () => ((mapBounds as any).indochina ? projectBounds((mapBounds as any).indochina) : null),
    [projection]
  );
  const japanRect = useMemo(
    () => ((mapBounds as any).japan ? projectBounds((mapBounds as any).japan) : null),
    [projection]
  );
  const chernobylRect = useMemo(
    () => ((mapBounds as any).chernobyl ? projectBounds((mapBounds as any).chernobyl) : null),
    [projection]
  );
  const aralRect = useMemo(
    () => ((mapBounds as any).aral ? projectBounds((mapBounds as any).aral) : null),
    [projection]
  );
  const thailandRect = useMemo(
    () => ((mapBounds as any).thailand ? projectBounds((mapBounds as any).thailand) : null),
    [projection]
  );
  const alaskaRect = useMemo(() => {
    const b = (mapBounds as any).alaska;
    if (!b) return null;
    const p0 = projection([-180.0, b.latMax]) || [0, 0];
    const p1 = projection([b.eastEndLon, b.latMin]) || [0, 0];
    const tileW = (p1[0] - p0[0]) / 7.0;
    return {
      left: p0[0] - 4.0 * tileW,
      top: p0[1],
      width: 11.0 * tileW,
      height: p1[1] - p0[1],
    };
  }, [projection]);

  const projectPoint = (lon: number, lat: number): [number, number] => {
    const pt = projection([lon, lat]);
    return pt ? [pt[0] - 120, pt[1] - 120] : [-9999, -9999];
  };

  const isVintage = theme === "vintage";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: isVintage ? "#25495B" : "#0B192C",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -120,
          top: -120,
          width: 1320,
          height: 2160,
          transform: `perspective(1450px) rotateX(${pitchDeg}deg)`,
          transformOrigin: "50% 52%",
        }}
      >
        {/* 1. Global Shaded Relief / Satellite Basemap */}
        {(centerLon < -110 || scale < 340) && (
          <Img
            src={staticFile(isVintage ? "maps/world_vintage_2k.jpg" : "maps/world_satellite_2k.jpg")}
            style={{
              position: "absolute",
              left: worldRect.left - worldRect.width,
              top: worldRect.top,
              width: worldRect.width,
              height: worldRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage:
                scale < 300
                  ? "linear-gradient(to bottom, transparent 0%, black 5%, black 95%, transparent 100%)"
                  : undefined,
            }}
          />
        )}
        {scale < 340 && (
          <Img
            src={staticFile(isVintage ? "maps/world_vintage_2k.jpg" : "maps/world_satellite_2k.jpg")}
            style={{
              position: "absolute",
              left: worldRect.left + worldRect.width,
              top: worldRect.top,
              width: worldRect.width,
              height: worldRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage:
                scale < 300
                  ? "linear-gradient(to bottom, transparent 0%, black 5%, black 95%, transparent 100%)"
                  : undefined,
            }}
          />
        )}
        <Img
          src={staticFile(isVintage ? "maps/world_vintage_2k.jpg" : "maps/world_satellite_2k.jpg")}
          style={{
            position: "absolute",
            left: worldRect.left,
            top: worldRect.top,
            width: worldRect.width,
            height: worldRect.height,
            maxWidth: "none",
            pointerEvents: "none",
            WebkitMaskImage:
              scale < 300
                ? "linear-gradient(to bottom, transparent 0%, black 5%, black 95%, transparent 100%)"
                : undefined,
          }}
        />

        {/* 2a. High-Res Transatlantic + North Americas Overlay */}
        {americasRect && scale > 320 && centerLon < 15 && centerLat > 8 && (
          <Img
            src={staticFile(isVintage ? "maps/americas_vintage_hires.jpg" : "maps/americas_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: americasRect.left,
              top: americasRect.top,
              width: americasRect.width,
              height: americasRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2a-bis. High-Res South America + Mid/South Atlantic Overlay */}
        {southAmericaRect && scale > 300 && centerLon < 18 && centerLat <= 28 && (
          <Img
            src={staticFile(
              isVintage ? "maps/south_america_vintage_hires.jpg" : "maps/south_america_satellite_hires.jpg"
            )}
            style={{
              position: "absolute",
              left: southAmericaRect.left,
              top: southAmericaRect.top,
              width: southAmericaRect.width,
              height: southAmericaRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2b. High-Res Europe Overlay */}
        {scale > 420 && centerLon > -25 && centerLon < 65 && (
          <Img
            src={staticFile(isVintage ? "maps/europe_vintage_hires.jpg" : "maps/europe_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: europeRect.left,
              top: europeRect.top,
              width: europeRect.width,
              height: europeRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2b-2. Ultra-High-Res z=6 Caribbean + Florida + US East Coast Overlay */}
        {caribbeanRect && scale > 550 && centerLon > -98 && centerLon < -64 && centerLat > 12 && centerLat < 42 && (
          <Img
            src={staticFile(isVintage ? "maps/caribbean_vintage_hires.jpg" : "maps/caribbean_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: caribbeanRect.left,
              top: caribbeanRect.top,
              width: caribbeanRect.width,
              height: caribbeanRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2c. Ultra-High-Res z=7 Caribbean / Haiti Close-Up Overlay */}
        {haitiRect && scale > 1600 && centerLon < -60 && centerLat < 28 && (
          <Img
            src={staticFile(isVintage ? "maps/haiti_vintage_hires.jpg" : "maps/haiti_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: haitiRect.left,
              top: haitiRect.top,
              width: haitiRect.width,
              height: haitiRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2d. Ultra-High-Res z=7 Holland / Low Countries Close-Up Overlay */}
        {hollandRect && scale > 1400 && centerLon > -4 && centerLon < 15 && centerLat > 46 && centerLat < 57 && (
          <Img
            src={staticFile(isVintage ? "maps/holland_vintage_hires.jpg" : "maps/holland_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: hollandRect.left,
              top: hollandRect.top,
              width: hollandRect.width,
              height: hollandRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2d-2. Ultra-High-Res z=7 Chernobyl / Ukraine / Southern Belarus Close-Up Overlay */}
        {chernobylRect && scale > 1550 && centerLon > 22 && centerLon < 40 && centerLat > 46 && centerLat < 56 && (
          <Img
            src={staticFile(isVintage ? "maps/chernobyl_vintage_hires.jpg" : "maps/chernobyl_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: chernobylRect.left,
              top: chernobylRect.top,
              width: chernobylRect.width,
              height: chernobylRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2e. High-Res Bering Strait + Siberia + Alaska + Canada Overlay */}
        {alaskaRect && scale > 340 && centerLon < -110 && centerLat > 38 && (
          <Img
            src={staticFile(isVintage ? "maps/alaska_vintage_hires.jpg" : "maps/alaska_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: alaskaRect.left,
              top: alaskaRect.top,
              width: alaskaRect.width,
              height: alaskaRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2f. High-Res East & Southeast Asia Overlay */}
        {aralRect && scale > 520 && centerLon > 46 && centerLon < 79 && centerLat > 32 && centerLat < 56 && (
          <Img
            src={staticFile(isVintage ? "maps/aral_vintage_hires.jpg" : "maps/aral_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: aralRect.left,
              top: aralRect.top,
              width: aralRect.width,
              height: aralRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}
        {eastAsiaRect && scale > 380 && centerLon > 72 && centerLon < 152 && centerLat > -5 && centerLat < 58 && (
          <Img
            src={staticFile(isVintage ? "maps/east_asia_vintage_hires.jpg" : "maps/east_asia_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: eastAsiaRect.left,
              top: eastAsiaRect.top,
              width: eastAsiaRect.width,
              height: eastAsiaRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2f-2. Ultra-High-Res z=6 Mainland Southeast Asia / Siam / Indochina Overlay */}
        {indochinaRect && scale > 650 && centerLon > 88 && centerLon < 118 && centerLat > 0 && centerLat < 28 && (
          <Img
            src={staticFile(isVintage ? "maps/indochina_vintage_hires.jpg" : "maps/indochina_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: indochinaRect.left,
              top: indochinaRect.top,
              width: indochinaRect.width,
              height: indochinaRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2f-3. Ultra-High-Res z=7 Kingdom of Thailand Close-Up Overlay */}
        {thailandRect && scale > 1750 && centerLon > 95 && centerLon < 109 && centerLat > 4 && centerLat < 22 && (
          <Img
            src={staticFile(isVintage ? "maps/thailand_vintage_hires.jpg" : "maps/thailand_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: thailandRect.left,
              top: thailandRect.top,
              width: thailandRect.width,
              height: thailandRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2g. Ultra-High-Res z=6 Korean Peninsula + Manchuria + Japan Sea Overlay */}
        {koreaRect && scale > 780 && centerLon > 115 && centerLon < 140 && centerLat > 28 && centerLat < 47 && (
          <Img
            src={staticFile(isVintage ? "maps/korea_vintage_hires.jpg" : "maps/korea_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: koreaRect.left,
              top: koreaRect.top,
              width: koreaRect.width,
              height: koreaRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 2g-2. Ultra-High-Res z=6 Japanese Archipelago + Japan Trench Overlay */}
        {japanRect && scale > 700 && centerLon > 126 && centerLon < 152 && centerLat > 24 && centerLat < 48 && (
          <Img
            src={staticFile(isVintage ? "maps/japan_vintage_hires.jpg" : "maps/japan_satellite_hires.jpg")}
            style={{
              position: "absolute",
              left: japanRect.left,
              top: japanRect.top,
              width: japanRect.width,
              height: japanRect.height,
              maxWidth: "none",
              pointerEvents: "none",
              WebkitMaskImage: FEATHER_MASK,
              WebkitMaskComposite: "source-in",
              maskComposite: "intersect",
            }}
          />
        )}

        {/* 3. Precision 1:10m Country Pigment Wash (Strictly Inside Coastlines — ZERO Ocean Bleed!) */}
        <svg
          width={1320}
          height={2160}
          viewBox="0 0 1320 2160"
          style={{
            position: "absolute",
            inset: 0,
            mixBlendMode: isVintage ? "multiply" : "normal",
            opacity: isVintage ? 0.80 : 0.62,
          }}
        >
          {renderedHighlights.map((item) => (
            <React.Fragment key={`wash-${item.key}`}>
              <path d={item.d} fill={item.fill} opacity={item.opacity} />
              {centerLon < -110 && (
                <path
                  d={item.d}
                  fill={item.fill}
                  opacity={item.opacity}
                  transform={`translate(${-worldRect.width}, 0)`}
                />
              )}
            </React.Fragment>
          ))}
        </svg>

        {/* 4. Razor-Sharp 1:10m Cartographic Borders, Inner-Clipped Rim Highlights & Custom Overlays */}
        <svg width={1320} height={2160} viewBox="0 0 1320 2160" style={{ position: "absolute", inset: 0 }}>
          <defs>
            {renderedHighlights.map((item) => (
              <clipPath key={`clip-${item.key}`} id={`clip-${item.key}`}>
                <path d={item.d} />
              </clipPath>
            ))}
          </defs>

          <path
            d={graticulePath}
            fill="none"
            stroke={isVintage ? "rgba(255,255,255,0.09)" : "rgba(186,230,253,0.09)"}
            strokeWidth={1.2}
          />

          {riverPaths.map((rp, idx) => (
            <path
              key={`riv-${idx}`}
              d={rp}
              fill="none"
              stroke={isVintage ? "rgba(44, 82, 104, 0.45)" : "rgba(56, 189, 248, 0.38)"}
              strokeWidth={scale > 2200 ? 2.2 : 1.4}
              strokeLinecap="round"
            />
          ))}

          {backgroundBorderPaths.map((d, idx) => (
            <React.Fragment key={`bdr-${idx}`}>
              <path
                d={d}
                fill="none"
                stroke={isVintage ? "rgba(58, 46, 32, 0.38)" : "rgba(226, 232, 240, 0.24)"}
                strokeWidth={1.25}
                strokeLinejoin="round"
              />
              {centerLon < -110 && (
                <path
                  d={d}
                  fill="none"
                  stroke={isVintage ? "rgba(58, 46, 32, 0.38)" : "rgba(226, 232, 240, 0.24)"}
                  strokeWidth={1.25}
                  strokeLinejoin="round"
                  transform={`translate(${-worldRect.width}, 0)`}
                />
              )}
            </React.Fragment>
          ))}

          {/* Inner-clipped highlight rim + exact 1:10m ink coastline stroke (0.0px ocean bleed!) */}
          {renderedHighlights.map((item) => (
            <React.Fragment key={`ink-${item.key}`}>
              <g clipPath={`url(#clip-${item.key})`}>
                <path
                  d={item.d}
                  fill={item.fill}
                  fillOpacity={isVintage ? 0.18 : 0.14}
                  stroke={item.glow ? "#FEF08A" : item.fill}
                  strokeWidth={item.glow ? 9 : 4}
                  strokeOpacity={item.glow ? 0.88 : 0.45}
                  strokeLinejoin="round"
                />
              </g>
              <path
                d={item.d}
                fill="none"
                stroke={item.stroke}
                strokeWidth={item.glow ? 2.8 : 2.1}
                strokeLinejoin="round"
              />
              {centerLon < -110 && (
                <path
                  d={item.d}
                  fill={item.fill}
                  fillOpacity={0.28}
                  stroke={item.stroke}
                  strokeWidth={item.glow ? 2.8 : 2.1}
                  strokeLinejoin="round"
                  transform={`translate(${-worldRect.width}, 0)`}
                />
              )}
            </React.Fragment>
          ))}

          {renderCustomSvg &&
            renderCustomSvg({
              pathGen,
              projection,
              worldFeatures: WORLD_FEATURES_50M,
              worldFeatures10m: WORLD_FEATURES_10M,
            })}
        </svg>

        {/* 5. Geo-Integrated Map Typography */}
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 120,
            width: 1080,
            height: 1920,
            pointerEvents: "none",
          }}
        >
          {territoryLabels.map((lbl, idx) => {
            const [lx, ly] = projectPoint(lbl.lon, lbl.lat);
            return (
              <div
                key={`tlbl-${idx}`}
                style={{
                  position: "absolute",
                  left: lx,
                  top: ly,
                  transform: `translate(-50%, -50%) rotate(${lbl.rotateDeg || 0}deg)`,
                  textAlign: "center",
                  fontFamily: "'IBM Plex Sans Thai', sans-serif",
                  fontWeight: 700,
                  fontSize: lbl.size || 30,
                  color: lbl.color || "#FFFBEB",
                  WebkitTextStroke: "6px rgba(20, 16, 13, 0.88)",
                  paintOrder: "stroke fill",
                  textShadow: "0 3px 10px rgba(0,0,0,0.65)",
                  whiteSpace: "nowrap",
                  letterSpacing: "0.02em",
                }}
              >
                {lbl.text}
                {lbl.subtext && (
                  <div style={{ fontSize: (lbl.size || 30) * 0.72, color: "#FDE68A", marginTop: -2 }}>
                    {lbl.subtext}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 6. Geo-Anchored Interactive Character & Prop Stage */}
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 120,
            width: 1080,
            height: 1920,
          }}
        >
          {children && children(projectPoint)}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 46%, rgba(0,0,0,0) 50%, rgba(10, 14, 20, 0.50) 100%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
