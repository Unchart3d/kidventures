"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useRouter, useSearchParams } from "next/navigation";
import { useSettings } from "@/hooks/useSettings";
import { usePlaces } from "@/hooks/usePlaces";

type MapEvent = {
    id: number;
    tag: string;
    title: string;
    location: string;
    dateLabel: string;
    price: string;
    description: string;
    details: string;
    lat: number;
    lon: number;
    color: "purple" | "teal" | "amber" | "coral";
};

type MapItem = {
    id: number;
    type: "event" | "place";
    name: string;
    lat: number;
    lon: number;
    description?: string;
    details?: string;
    price?: string;
    date?: string;
    tag?: string;
    location?: string;
};

function createMarkerIcon(background: string, size = 16) {
    const outerSize = size + 6;
    const innerSize = Math.max(6, size - 8);

    return L.divIcon({
        html: `<div style="width:${outerSize}px;height:${outerSize}px;display:flex;align-items:center;justify-content:center;">
            <div style="width:${outerSize}px;height:${outerSize}px;border-radius:9999px;background:${background};border:3px solid #111827;box-shadow:0 3px 10px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
                <div style="width:${innerSize}px;height:${innerSize}px;border-radius:9999px;background:#ffffff;border:1px solid rgba(255,255,255,0.8);"></div>
            </div>
        </div>`,
        className: "",
        iconSize: [outerSize, outerSize],
        iconAnchor: [outerSize / 2, outerSize / 2],
        popupAnchor: [0, -(outerSize / 2)],
    });
}

const eventColorMap = {
    purple: { base: "#7C6FCD", selected: "#5B4FC5" },
    teal: { base: "#0F6E56", selected: "#0B4F3B" },
    amber: { base: "#A65A14", selected: "#81450D" },
    coral: { base: "#993C1D", selected: "#7A2B14" },
};

const placeIcon = createMarkerIcon("#16a34a", 14);
const placeIconSelected = createMarkerIcon("#15803d", 18);

function getEventMarkerIcon(color: MapEvent["color"], selected: boolean) {
    const palette = eventColorMap[color] ?? eventColorMap.purple;
    return createMarkerIcon(selected ? palette.selected : palette.base, selected ? 20 : 16);
}

function FlyTo({ lat, lon }: { lat: number; lon: number }) {
    const map = useMap();
    useEffect(() => {
        map.flyTo([lat, lon], 14, { duration: 0.9 });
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

function FitBounds({ points, enabled }: { points: Array<[number, number]>; enabled: boolean }) {
    const map = useMap();

    useEffect(() => {
        if (!enabled || points.length === 0) return;

        const bounds = L.latLngBounds(points);
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13 });
    }, [enabled, map, points]);

    return null;
}

type SelectableMarkerProps = {
    position: [number, number];
    icon: L.DivIcon;
    isSelected: boolean;
    onClick: () => void;
    children: ReactNode;
};

function SelectableMarker({ position, icon, isSelected, onClick, children }: SelectableMarkerProps) {
    const markerRef = useRef<L.Marker | null>(null);

    useEffect(() => {
        if (isSelected) {
            markerRef.current?.openPopup();
        }
    }, [isSelected]);

    return (
        <Marker ref={markerRef} position={position} icon={icon} eventHandlers={{ click: onClick }}>
            {children}
        </Marker>
    );
}

export default function MapView() {
    const { settings } = useSettings();
    const router = useRouter();
    const searchParams = useSearchParams();

    const selectedEventId = searchParams.get("eventId") ? Number(searchParams.get("eventId")) : null;
    const selectedPlaceId = searchParams.get("placeId") ? Number(searchParams.get("placeId")) : null;
    const selectedLat = searchParams.get("lat") ? Number(searchParams.get("lat")) : null;
    const selectedLon = searchParams.get("lon") ? Number(searchParams.get("lon")) : null;

    const [events, setEvents] = useState<MapEvent[]>([]);
    const [eventsLoading, setEventsLoading] = useState(true);

    const { places } = usePlaces({
        lat: settings.location.lat,
        lon: settings.location.lon,
        radiusMi: settings.radius,
        category: settings.activeCategory,
    });

    useEffect(() => {
        setEventsLoading(true);
        const params = new URLSearchParams({
            date: settings.activeDate,
            category: "All",
            freeOnly: String(settings.freeOnly),
            indoorOnly: String(settings.indoorOnly),
            maxPrice: String(settings.maxPrice),
            limit: "all",
        });

        fetch(`/api/events?${params.toString()}`)
            .then((res) => res.json())
            .then((data: { events?: MapEvent[] }) => {
                setEvents(data.events ?? []);
            })
            .finally(() => setEventsLoading(false));
    }, [settings.activeDate, settings.freeOnly, settings.indoorOnly, settings.maxPrice]);

    const markerPoints = useMemo(() => {
        const points: Array<[number, number]> = [];
        events.forEach((event) => points.push([event.lat, event.lon]));
        places.forEach((place) => points.push([place.lat, place.lon]));
        return points;
    }, [events, places]);

    const centerLat = selectedLat ?? settings.location.lat;
    const centerLon = selectedLon ?? settings.location.lon;

    function updateSelection(item: MapItem) {
        const params = new URLSearchParams(searchParams.toString());
        params.set("lat", String(item.lat));
        params.set("lon", String(item.lon));

        if (item.type === "event") {
            params.set("eventId", String(item.id));
            params.delete("placeId");
        } else {
            params.set("placeId", String(item.id));
            params.delete("eventId");
        }

        router.replace(`/map?${params.toString()}`);
    }

    return (
        <div style={{ height: "100%", width: "100%", position: "relative" }}>
            <MapContainer
                center={[centerLat, centerLon]}
                zoom={13}
                style={{ height: "100%", width: "100%" }}
                zoomControl={false}
            >
                <InvalidateSize />
                <FitBounds points={markerPoints} enabled={!selectedLat && !selectedLon} />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {selectedLat && selectedLon && <FlyTo lat={selectedLat} lon={selectedLon} />}

                {events.map((event) => {
                    const isSelected = selectedEventId === event.id;
                    const eventAccent = eventColorMap[event.color] ?? eventColorMap.purple;
                    return (
                        <SelectableMarker
                            key={`event-${event.id}`}
                            position={[event.lat, event.lon]}
                            icon={getEventMarkerIcon(event.color, isSelected)}
                            isSelected={isSelected}
                            onClick={() => updateSelection({
                                id: event.id,
                                type: "event",
                                name: event.title,
                                lat: event.lat,
                                lon: event.lon,
                                description: event.description,
                                details: event.details,
                                price: event.price,
                                date: event.dateLabel,
                                tag: event.tag,
                                location: event.location,
                            })}
                        >
                            <Popup>
                                <div style={{ minWidth: 220, maxWidth: 280, padding: 4 }}>
                                    <div style={{ fontWeight: 700, fontSize: 14 }}>{event.title}</div>
                                    <div style={{ fontSize: 12, color: eventAccent.base, marginTop: 4, fontWeight: 600 }}>{event.tag}</div>
                                    <div style={{ fontSize: 12, color: "#6b6b6b", marginTop: 6, lineHeight: 1.4 }}>{event.description}</div>
                                    <div style={{ fontSize: 12, color: "#6b6b6b", marginTop: 8 }}>📍 {event.location}</div>
                                    <div style={{ fontSize: 12, color: "#6b6b6b", marginTop: 3 }}>🗓 {event.dateLabel}</div>
                                    <div style={{ fontSize: 12, color: "#6b6b6b", marginTop: 3 }}>💵 {event.price}</div>
                                </div>
                            </Popup>
                        </SelectableMarker>
                    );
                })}

                {places.map((place) => {
                    const isSelected = selectedPlaceId === place.id;
                    return (
                        <SelectableMarker
                            key={`place-${place.id}`}
                            position={[place.lat, place.lon]}
                            icon={isSelected ? placeIconSelected : placeIcon}
                            isSelected={isSelected}
                            onClick={() => updateSelection({
                                id: place.id,
                                type: "place",
                                name: place.name,
                                lat: place.lat,
                                lon: place.lon,
                                description: place.distanceMi != null ? (place.distanceMi < 0.1 ? "Nearby" : `${place.distanceMi.toFixed(1)} mi away`) : "",
                            })}
                        >
                            <Popup>
                                <div style={{ minWidth: 220, maxWidth: 280, padding: 4 }}>
                                    <div style={{ fontWeight: 700, fontSize: 14 }}>{place.name}</div>
                                    <div style={{ fontSize: 12, color: "#6b6b6b", marginTop: 4 }}>
                                        {place.type.replace(/_/g, " ")}
                                    </div>
                                    <div style={{ fontSize: 12, color: "#6b6b6b", marginTop: 4 }}>
                                        {place.distanceMi != null
                                            ? place.distanceMi < 0.1
                                                ? "Nearby"
                                                : `${place.distanceMi.toFixed(1)} mi away`
                                            : ""}
                                    </div>
                                    {place.tags?.["addr:street"] ? (
                                        <div style={{ fontSize: 12, color: "#6b6b6b", marginTop: 4 }}>
                                            📍 {place.tags["addr:street"]}
                                        </div>
                                    ) : null}
                                </div>
                            </Popup>
                        </SelectableMarker>
                    );
                })}
            </MapContainer>
        </div>
    );
}