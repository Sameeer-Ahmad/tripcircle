"use client";

import { Marker, type Map } from "maplibre-gl";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export type Spot = { latitude: number; longitude: number };

type MapMarkerProps = {
  map: Map;
  spot: Spot;
  anchor?: "bottom" | "center";
  isDraggable?: boolean;
  isOnTop?: boolean;
  onDragEnd?: (newSpot: Spot) => void;
  children: ReactNode;
};

export function MapMarker({
  map,
  spot,
  anchor = "center",
  isDraggable = false,
  isOnTop = false,
  onDragEnd,
  children,
}: MapMarkerProps) {
  const [element] = useState(() => document.createElement("div"));
  const markerRef = useRef<Marker>(null);
  const { latitude, longitude } = spot;

  const handleDragEnd = useEffectEvent((marker: Marker) => {
    const { lat, lng } = marker.getLngLat().wrap();
    onDragEnd?.({ latitude: lat, longitude: lng });
  });

  useEffect(() => {
    const marker = new Marker({ element, anchor }).setLngLat([0, 0]).addTo(map);
    const box = marker.getElement();
    box.role = "presentation";
    box.removeAttribute("aria-label");
    marker.on("dragend", () => handleDragEnd(marker));
    markerRef.current = marker;
    return () => {
      marker.remove();
    };
  }, [map, element, anchor]);

  useEffect(() => {
    markerRef.current?.setLngLat([longitude, latitude]);
  }, [map, element, anchor, longitude, latitude]);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;
    marker.setDraggable(isDraggable);
    marker.getElement().style.zIndex = isOnTop ? "1" : "";
  }, [map, element, anchor, isDraggable, isOnTop]);

  return createPortal(children, element);
}
