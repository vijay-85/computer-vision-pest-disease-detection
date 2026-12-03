"use client";

import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
});

export default function CropHealthMap() {
  return <LeafletMap />;
}