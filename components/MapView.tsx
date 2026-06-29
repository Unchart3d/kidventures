"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useSearchParams } from "next/navigation";
import { useSettings } from "@/hooks/useSettings";
import { usePlaces } from "@/hooks/usePlaces";

// Fix Leaflet's missing default marker icons in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const highlightIcon = new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [30, 46],
    iconAnchor: [15, 46],
    popupAnchor: [0, -46],
    className: "hue-rotate-[260deg]", // purple tint for selected
});

const defaultIcon = new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [20, 32],
    iconAnchor: [10, 32],
    popupAnchor: [0, -32],
});

// Flies map to the selected place when placeId changes
function FlyTo({ lat, lon }: { lat: number; lon: number }) {
    const map = useMap();
    useEffect(() => {
        map.flyTo([lat, lon], 15, { duration: 1 });
    }, [lat, lon, map]);
    return null;
}

function InvalidateSize() {
    const map = useMap();
    useEffect(() => {
        setTimeout(() => map.invalidateSize(), 100);
    }, [map]);
    return null;
}

export default function MapView() {
    const { settings } = useSettings();
    const searchParams = useSearchParams();

    const selectedId = searchParams.get("placeId") ? Number(searchParams.get("placeId")) : null;
    const selectedLat = searchParams.get("lat") ? Number(searchParams.get("lat")) : null;
    const selectedLon = searchParams.get("lon") ? Number(searchParams.get("lon")) : null;

    const { places } = usePlaces({
        lat: settings.location.lat,
        lon: settings.location.lon,
    });

    const centerLat = selectedLat ?? settings.location.lat;
    const centerLon = selectedLon ?? settings.location.lon;

    return (
        <div style={{ height: "100%", width: "100%" }}>
            <MapContainer
                center={[centerLat, centerLon]}
                zoom={13}
                style={{ height: "100%", width: "100%" }}
                zoomControl={false}
            >
                <InvalidateSize />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {selectedLat && selectedLon && (
                    <FlyTo lat={selectedLat} lon={selectedLon} />
                )}

                {places.map((place) => {
                    const isSelected = place.id === selectedId;
                    return (
                        <Marker
                            key={place.id}
                            position={[place.lat, place.lon]}
                            icon={isSelected ? highlightIcon : defaultIcon}
                        >
                            <Popup>
                                <div style={{ minWidth: 120 }}>
                                    <div style={{ fontWeight: 600, fontSize: 13 }}>{place.name}</div>
                                    <div style={{ fontSize: 11, color: "#6b6b6b", marginTop: 2 }}>
                                        {place.distanceMi != null
                                            ? place.distanceMi < 0.1
                                                ? "Nearby"
                                                : `${place.distanceMi.toFixed(1)} mi away`
                                            : ""}
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
}