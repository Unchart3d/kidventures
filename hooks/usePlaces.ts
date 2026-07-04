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

function cacheKey(lat: number, lon: number, radiusMi: number, category: string) {
    return `kidventure-places-${roundCoord(lat)}-${roundCoord(lon)}-${radiusMi}-${category}`;
}

function readCachedPlaces(key: string): Place[] | null {
    if (typeof window === "undefined") return null;

    try {
        const cached = localStorage.getItem(key);
        if (!cached) return null;

        const parsed = JSON.parse(cached);
        return Array.isArray(parsed?.places) ? parsed.places : null;
    } catch {
        return null;
    }
}

interface UsePlacesOptions {
    lat: number | null;
    lon: number | null;
    radiusMi?: number;
    category?: string;
}

export function usePlaces({ lat, lon, radiusMi = 10, category = "All" }: UsePlacesOptions) {
    const [places, setPlaces] = useState<Place[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const lastKey = useRef<string | null>(null);

    useEffect(() => {
        if (lat == null || lon == null) return;
        const key = cacheKey(lat, lon, radiusMi, category);
        if (key === lastKey.current) return;
        lastKey.current = key;

        let cancelled = false;
        setLoading(true);
        setError(null);

        const cachedPlaces = readCachedPlaces(key);
        if (cachedPlaces) {
            setPlaces(cachedPlaces);
        }

        fetch(`/api/parks?lat=${lat}&lon=${lon}&radiusMi=${radiusMi}&category=${encodeURIComponent(category)}`)
            .then((res) => res.json())
            .then((data) => {
                if (cancelled) return;
                if (data.error) throw new Error(data.error);
                setPlaces(data.places);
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
    }, [lat, lon, radiusMi, category]);

    return { places, loading, error };
}