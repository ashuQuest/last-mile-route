import React from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Reusable map shell so we keep Leaflet setup in one place
const MapView = ({ center, children, zoom = 13 }) => {
  if (!center) {
    return (
      <div className="h-full w-full rounded-2xl bg-slate-200 flex items-center justify-center text-xs text-slate-500">
        Waiting for location…
      </div>
    );
  }

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom
      className="h-full w-full rounded-2xl overflow-hidden"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {children}
    </MapContainer>
  );
};

export default MapView;


