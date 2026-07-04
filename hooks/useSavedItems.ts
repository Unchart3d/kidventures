"use client";

import { useEffect, useState } from "react";

export type SavedItemType = "event" | "place" | "movie";

export type SavedItem = {
    id: string;
    type: SavedItemType;
    title: string;
    subtitle?: string;
    href: string;
};

const STORAGE_KEY = "kidventure-saved";

function readSavedItems(): SavedItem[] {
    if (typeof window === "undefined") return [];

    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeSavedItems(items: SavedItem[]) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function useSavedItems() {
    const [savedItems, setSavedItems] = useState<SavedItem[]>([]);

    useEffect(() => {
        setSavedItems(readSavedItems());
    }, []);

    const isSaved = (id: string, type: SavedItemType) =>
        savedItems.some((item) => item.id === id && item.type === type);

    const toggleSaved = (item: SavedItem) => {
        setSavedItems((current) => {
            const exists = current.some((entry) => entry.id === item.id && entry.type === item.type);
            const next = exists
                ? current.filter((entry) => !(entry.id === item.id && entry.type === item.type))
                : [...current, item];
            writeSavedItems(next);
            return next;
        });
    };

    const removeSaved = (id: string, type: SavedItemType) => {
        setSavedItems((current) => {
            const next = current.filter((entry) => !(entry.id === id && entry.type === type));
            writeSavedItems(next);
            return next;
        });
    };

    return { savedItems, toggleSaved, removeSaved, isSaved };
}
