"use client";

import { useState, useEffect, useRef } from "react";
import { fetchNearbyParks, Place } from '../app/api/parks/route';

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

        // Check localStorage cache first
        const cached = localStorage.getItem(key);
        if (cached) {
            try {
                const { places: cachedPlaces, timestamp } = JSON.parse(cached);
                const ageHours = (Date.now() - timestamp) / 1000 / 60 / 60;
                if (ageHours < 24) {
                    setPlaces(cachedPlaces);
                    return; // skip fetch entirely
                }
            } catch {
                // bad cache entry, fall through to fetch
            }
        }

        let cancelled = false;
        setLoading(true);
        setError(null);

        fetchNearbyParks(lat, lon, radiusMi)
            .then((results) => {
                if (cancelled) return;
                setPlaces(results);
                localStorage.setItem(key, JSON.stringify({ places: results, timestamp: Date.now() }));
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