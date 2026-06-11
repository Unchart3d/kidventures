"use client";

import { useState, useEffect } from "react";

type Settings = {
    location: { label: string; lat: number; lon: number };
    radius: number;
    useGPS: boolean;
    numKids: number;
    kidAges: number[];
    darkMode: boolean;
    freeOnly: boolean;
    indoorOnly: boolean;
    maxPrice: number;
    interests: string[];
    activeDate: string;
    activeCategory: string;
};

const defaults: Settings = {
    location: { label: "Waukee, IA", lat: 41.6105, lon: -93.9893 },
    radius: 10,
    useGPS: false,
    numKids: 1,
    kidAges: [4],
    darkMode: true,
    freeOnly: false,
    indoorOnly: false,
    maxPrice: 50,
    interests: ["Parks", "Events", "Movies"],
    activeDate: "Today",
    activeCategory: "All",
};

export function useSettings() {
    const [settings, setSettings] = useState<Settings>(defaults);
    const [loaded, setLoaded] = useState(false);

    // Load from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem("kidventure-settings");
        if (stored) {
            setSettings(JSON.parse(stored));
        }
        setLoaded(true);
    }, []);

    // Save to localStorage and dispatch event whenever settings change
    useEffect(() => {
        if (loaded) {
            localStorage.setItem("kidventure-settings", JSON.stringify(settings));
            window.dispatchEvent(new Event("kidventure-settings-changed"));
        }
    }, [settings, loaded]);

    const update = (patch: Partial<Settings>) => {
        setSettings((prev) => ({ ...prev, ...patch }));
    };

    const detectLocation = () => {
        console.log("detectLocation called");
        if (!navigator.geolocation) {
            console.log("geolocation not supported");
            update({ useGPS: false });
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                console.log("got position:", position.coords);
                const { latitude, longitude } = position.coords;

                try {
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
                    );
                    const data = await res.json();
                    console.log("nominatim data:", data);

                    const stateAbbreviations: Record<string, string> = {
                        Alabama: "AL", Alaska: "AK", Arizona: "AZ", Arkansas: "AR", California: "CA",
                        Colorado: "CO", Connecticut: "CT", Delaware: "DE", Florida: "FL", Georgia: "GA",
                        Hawaii: "HI", Idaho: "ID", Illinois: "IL", Indiana: "IN", Iowa: "IA",
                        Kansas: "KS", Kentucky: "KY", Louisiana: "LA", Maine: "ME", Maryland: "MD",
                        Massachusetts: "MA", Michigan: "MI", Minnesota: "MN", Mississippi: "MS",
                        Missouri: "MO", Montana: "MT", Nebraska: "NE", Nevada: "NV", "New Hampshire": "NH",
                        "New Jersey": "NJ", "New Mexico": "NM", "New York": "NY", "North Carolina": "NC",
                        "North Dakota": "ND", Ohio: "OH", Oklahoma: "OK", Oregon: "OR", Pennsylvania: "PA",
                        "Rhode Island": "RI", "South Carolina": "SC", "South Dakota": "SD", Tennessee: "TN",
                        Texas: "TX", Utah: "UT", Vermont: "VT", Virginia: "VA", Washington: "WA",
                        "West Virginia": "WV", Wisconsin: "WI", Wyoming: "WY",
                    };

                    const city =
                        data.address.city ||
                        data.address.town ||
                        data.address.village ||
                        data.address.suburb ||
                        "Current Location";
                    const fullState = data.address.state || "";
                    const state = stateAbbreviations[fullState] || fullState;

                    console.log("resolved location:", city, state);

                    update({
                        location: {
                            label: `${city}${state ? `, ${state}` : ""}`,
                            lat: latitude,
                            lon: longitude,
                        },
                    });
                } catch (error) {
                    console.log("fetch error:", error);
                    update({
                        location: {
                            label: "Current Location",
                            lat: latitude,
                            lon: longitude,
                        },
                    });
                }
            },
            (error) => {
                console.log("error code:", error.code, "message:", error.message);
                update({ useGPS: false });
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000,
            }
        );
    };

    return { settings, update, loaded, detectLocation };
}