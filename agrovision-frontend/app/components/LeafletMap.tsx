"use client";

import { useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import L from "leaflet";

type Severity = "high" | "moderate" | "healthy";

type MapDetection = {
  crop: string;
  disease: string;
  confidence: number;
  severity: Severity;
  position: [number, number];
};

const highSeverityIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 18px;
      height: 18px;
      background: #dc2626;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    "></div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

const moderateIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 18px;
      height: 18px;
      background: #eab308;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    "></div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

const healthyIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 18px;
      height: 18px;
      background: #16a34a;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    "></div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

const mapDetections: MapDetection[] = [
  {
    crop: "Tomato",
    disease: "Early Blight",
    confidence: 94,
    severity: "moderate",
    position: [12.9716, 77.5946],
  },
  {
    crop: "Potato",
    disease: "Late Blight",
    confidence: 92,
    severity: "high",
    position: [12.9352, 77.6245],
  },
  {
    crop: "Maize",
    disease: "Healthy",
    confidence: 96,
    severity: "healthy",
    position: [13.0358, 77.597],
  },
];

function getIcon(severity: Severity) {
  if (severity === "high") {
    return highSeverityIcon;
  }

  if (severity === "moderate") {
    return moderateIcon;
  }

  return healthyIcon;
}

export default function LeafletMap() {
  const [filter, setFilter] = useState<Severity | "all">("all");

  const filteredDetections =
    filter === "all"
      ? mapDetections
      : mapDetections.filter(
          (detection) => detection.severity === filter
        );

  return (
    <div className="relative h-full w-full">
      {/* Filter Buttons */}
      <div className="absolute left-20 top-4 z-[1000] flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`rounded-full px-3 py-1.5 text-xs font-medium shadow-sm ${
            filter === "all"
              ? "bg-green-900 text-white"
              : "bg-white text-gray-700 hover:bg-green-50"
          }`}
        >
          All
        </button>

        <button
          onClick={() => setFilter("high")}
          className={`rounded-full px-3 py-1.5 text-xs font-medium shadow-sm ${
            filter === "high"
              ? "bg-red-600 text-white"
              : "bg-white text-gray-700 hover:bg-red-50"
          }`}
        >
          High
        </button>

        <button
          onClick={() => setFilter("moderate")}
          className={`rounded-full px-3 py-1.5 text-xs font-medium shadow-sm ${
            filter === "moderate"
              ? "bg-amber-500 text-white"
              : "bg-white text-gray-700 hover:bg-amber-50"
          }`}
        >
          Moderate
        </button>

        <button
          onClick={() => setFilter("healthy")}
          className={`rounded-full px-3 py-1.5 text-xs font-medium shadow-sm ${
            filter === "healthy"
              ? "bg-green-600 text-white"
              : "bg-white text-gray-700 hover:bg-green-50"
          }`}
        >
          Healthy
        </button>
      </div>

      <MapContainer
        center={[12.9716, 77.5946]}
        zoom={11}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {filteredDetections.map((detection, index) => (
          <Marker
            key={`${detection.crop}-${detection.disease}-${index}`}
            position={detection.position}
            icon={getIcon(detection.severity)}
          >
            <Popup>
              <strong>
                {detection.crop} — {detection.disease}
              </strong>

              <br />

              Confidence: {detection.confidence}%

              <br />

              {detection.severity === "healthy"
                ? "Status: Healthy"
                : `Severity: ${
                    detection.severity === "high"
                      ? "High"
                      : "Moderate"
                  }`}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}