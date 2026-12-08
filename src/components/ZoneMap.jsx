import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [30.0444, 31.2357];
const DEFAULT_ZOOM = 12;

const round6 = (n) => Math.round(n * 1e6) / 1e6;
const isValidPoint = (p) =>
  p &&
  p.lat !== "" &&
  p.lng !== "" &&
  p.lat != null &&
  p.lng != null &&
  !Number.isNaN(Number(p.lat)) &&
  !Number.isNaN(Number(p.lng));

const makePinIcon = (label) =>
  L.divIcon({
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:#f5b301;color:#fff;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;">${label ?? ""}</div>`,
  });

/**
 * Interactive Leaflet map for placing zone circle centers or polygon vertices.
 */
export default function ZoneMap({
  mode,
  center,
  radius,
  onCenterChange,
  points,
  onPointsChange,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const fittedRef = useRef(false);

  const propsRef = useRef({ mode, center, points, onCenterChange, onPointsChange });
  useEffect(() => {
    propsRef.current = { mode, center, points, onCenterChange, onPointsChange };
  }, [mode, center, points, onCenterChange, onPointsChange]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);

    map.on("click", (e) => {
      const { mode: m, points: pts, onCenterChange: setCenter, onPointsChange: setPoints } =
        propsRef.current;
      const clicked = { lat: round6(e.latlng.lat), lng: round6(e.latlng.lng) };

      if (m === "circle") {
        setCenter?.(clicked);
      } else if (m === "polygon") {
        const valid = (pts || []).filter(isValidPoint);
        setPoints?.([...valid, clicked]);
      }
    });

    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      fittedRef.current = false;
    };
  }, []);

  // Sync markers, shapes, and initial bounds
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (mode === "circle" && isValidPoint(center)) {
      const lat = Number(center.lat);
      const lng = Number(center.lng);
      const r = Number(radius) > 0 ? Number(radius) : 500;

      const circle = L.circle([lat, lng], {
        radius: r,
        color: "#f5b301",
        fillColor: "#f5b301",
        fillOpacity: 0.18,
        weight: 2,
      }).addTo(group);

      const marker = L.marker([lat, lng], {
        draggable: true,
        icon: makePinIcon("●"),
      }).addTo(group);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        propsRef.current.onCenterChange?.({
          lat: round6(pos.lat),
          lng: round6(pos.lng),
        });
      });

      if (!fittedRef.current) {
        map.fitBounds(circle.getBounds(), { padding: [32, 32], maxZoom: 15 });
        fittedRef.current = true;
      }
    }

    if (mode === "polygon") {
      const valid = (points || []).filter(isValidPoint);
      const latLngs = valid.map((p) => [Number(p.lat), Number(p.lng)]);

      if (latLngs.length >= 3) {
        L.polygon(latLngs, {
          color: "#f5b301",
          fillColor: "#f5b301",
          fillOpacity: 0.18,
          weight: 2,
        }).addTo(group);
      } else if (latLngs.length === 2) {
        L.polyline(latLngs, {
          color: "#f5b301",
          weight: 2,
          dashArray: "6 6",
        }).addTo(group);
      }

      valid.forEach((p, idx) => {
        const marker = L.marker([Number(p.lat), Number(p.lng)], {
          draggable: true,
          icon: makePinIcon(idx + 1),
        }).addTo(group);

        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          const updated = valid.map((pt, j) =>
            j === idx ? { lat: round6(pos.lat), lng: round6(pos.lng) } : pt,
          );
          propsRef.current.onPointsChange?.(updated);
        });
      });

      if (latLngs.length > 0 && !fittedRef.current) {
        map.fitBounds(L.latLngBounds(latLngs), { padding: [32, 32], maxZoom: 15 });
        fittedRef.current = true;
      }
    }
  }, [mode, center, radius, points]);

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        className="h-80 w-full rounded-xl border border-slate-200 overflow-hidden z-0"
      />
      <p className="text-xs text-slate-500">
        {mode === "circle"
          ? "Click on the map to set the centre point, or drag the marker to adjust."
          : "Click on the map to add polygon points in order, or drag markers to adjust."}
      </p>
    </div>
  );
}
