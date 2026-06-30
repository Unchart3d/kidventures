"use client";
import { useState, useEffect, useRef } from "react";

export type PlaceType =
    | 'playground'
    | 'park'
    | 'pool'
    | 'library'
    | 'zoo'
    | 'aquarium'
    | 'theme_park'
    | 'water_park'
    | 'mini_golf'
    | 'arcade'
    | 'toy_store'
    | 'indoor_play';

export interface Place {
    id: number;
    name: string;
    type: PlaceType;
    lat: number;
    lon: number;
    distanceMi?: number;
    tags: Record<string, string>;
}

function roundCoord(val: number, decimals = 2) {
    const factor = 10 ** decimals;
    return Math.round(val * factor) / factor;
}

function cacheKey(lat: number, lon: number, radiusMi: number) {
    return `kidventure-places-${roundCoord(lat)}-${roundCoord(lon)}-${radiusMi}`;
}

interface UsePlacesOptions {
    lat: number | null;
    lon: number | null;
    radiusMi?: number;
}

export function usePlaces({ lat, lon, radiusMi = 10 }: UsePlacesOptions) {
    const [places, setPlaces] = useState<Place[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const lastKey = useRef<string | null>(null);

    useEffect(() => {
        if (lat == null || lon == null) return;
        const key = cacheKey(lat, lon, radiusMi);
        if (key === lastKey.current) return;
        lastKey.current = key;

        // Always fetch fresh from the API on mount / coordinate change (i.e. on every page refresh).
        // We intentionally do NOT read from localStorage before fetching, so stale/empty
        // results never block a retry.

        let cancelled = false;
        setLoading(true);
        setError(null);

        fetch(`/api/parks?lat=${lat}&lon=${lon}&radiusMi=${radiusMi}`)
            .then((res) => res.json())
            .then((data) => {
                if (cancelled) return;
                if (data.error) throw new Error(data.error);
                setPlaces(data.places);
                // Still write to cache in case it's useful elsewhere later,
                // but it's no longer consulted before a fetch.
                localStorage.setItem(key, JSON.stringify({ places: data.places, timestamp: Date.now() }));
            })
            .catch((err) => {
                if (!cancelled) setError("Could not load nearby places.");
                console.error(err);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => { cancelled = true; };
    }, [lat, lon, radiusMi]);

    return { places, loading, error };
}