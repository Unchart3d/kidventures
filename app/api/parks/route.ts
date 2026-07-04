import { NextRequest, NextResponse } from "next/server";

const OVERPASS_ENDPOINTS = [
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass-api.de/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

const PER_ENDPOINT_TIMEOUT_MS = 8000;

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

export const PLACE_ICONS: Record<PlaceType, string> = {
    playground: "🛝",
    park: "🌳",
    pool: "🏊",
    library: "📚",
    zoo: "🦁",
    aquarium: "🐠",
    theme_park: "🎡",
    water_park: "💦",
    mini_golf: "⛳",
    arcade: "🕹️",
    toy_store: "🧸",
    indoor_play: "🤸",
};

export interface Place {
    id: number;
    name: string;
    type: PlaceType;
    lat: number;
    lon: number;
    distanceMi?: number;
    tags: Record<string, string>;
}

function buildQuery(lat: number, lon: number, radiusMeters: number): string {
    const around = `around:${radiusMeters},${lat},${lon}`;
    return `
    [out:json][timeout:25];
    (
      nwr["leisure"="playground"](${around});
      nwr["leisure"="park"](${around});
      nwr["amenity"="swimming_pool"]["access"!="private"](${around});
      nwr["tourism"="zoo"](${around});
      nwr["tourism"="aquarium"](${around});
      nwr["tourism"="theme_park"](${around});
      nwr["leisure"="water_park"](${around});
      nwr["leisure"="miniature_golf"](${around});
      nwr["leisure"="amusement_arcade"](${around});
      nwr["shop"="toys"](${around});
      nwr["leisure"="indoor_play"](${around});
      nwr["sport"="trampoline"](${around});
    );
    out center;
  `;
}

function classifyType(tags: Record<string, string>): PlaceType {
    if (tags.leisure === 'playground') return 'playground';
    if (tags.amenity === 'swimming_pool') return 'pool';
    if (tags.tourism === 'zoo') return 'zoo';
    if (tags.tourism === 'aquarium') return 'aquarium';
    if (tags.tourism === 'theme_park') return 'theme_park';
    if (tags.leisure === 'water_park') return 'water_park';
    if (tags.leisure === 'miniature_golf') return 'mini_golf';
    if (tags.leisure === 'amusement_arcade') return 'arcade';
    if (tags.shop === 'toys') return 'toy_store';
    if (tags.leisure === 'indoor_play' || tags.sport === 'trampoline') return 'indoor_play';
    return 'park';
}

function matchesCategory(type: PlaceType, category: string): boolean {
    switch (category) {
        case 'Parks':
            return ['park', 'playground', 'zoo', 'aquarium', 'theme_park'].includes(type);
        case 'Pools':
            return ['pool', 'water_park'].includes(type);
        case 'Libraries':
            return type === 'library';
        case 'Events':
        case 'Movies':
        case 'All':
        default:
            return true;
    }
}

function haversineMi(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 3958.8;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Fetch a single Overpass endpoint with its own abort controller.
// Throws on failure/timeout/bad-response so Promise.any can move on to the next settled one.
async function fetchFromEndpoint(
    endpoint: string,
    body: string,
    lat: number,
    lon: number,
    category: string
): Promise<Place[]> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), PER_ENDPOINT_TIMEOUT_MS);

    try {
        const res = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "User-Agent": "Kidventure/1.0 (https://github.com/your-repo)",
                "Accept": "application/json, */*",
                "Accept-Encoding": "gzip, deflate",
            },
            body,
            signal: controller.signal,
        });

        const contentType = res.headers.get("content-type") ?? "";
        if (!res.ok || !contentType.includes("json")) {
            const text = await res.text();
            console.error(`Bad response from ${endpoint}: status=${res.status}`, text.slice(0, 300));
            throw new Error(`Non-JSON response from ${endpoint}`);
        }

        const data = await res.json();

        const places: Place[] = data.elements
            .filter((el: any) => el.tags?.name)
            .map((el: any) => {
                const pointLat = el.center?.lat ?? el.lat;
                const pointLon = el.center?.lon ?? el.lon;

                if (pointLat == null || pointLon == null) {
                    return null;
                }

                return {
                    id: el.id,
                    name: el.tags.name,
                    type: classifyType(el.tags),
                    lat: pointLat,
                    lon: pointLon,
                    distanceMi: haversineMi(lat, lon, pointLat, pointLon),
                    tags: el.tags,
                } as Place;
            })
            .filter(Boolean)
            .filter((place: Place | null) => place != null && matchesCategory(place.type, category))
            .sort((a: Place, b: Place) => (a.distanceMi ?? 0) - (b.distanceMi ?? 0));

        return places;
    } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
            console.warn(`Overpass endpoint timed out: ${endpoint}`);
        } else {
            console.warn(`Overpass endpoint failed: ${endpoint}`, err);
        }
        throw err;
    } finally {
        clearTimeout(timeoutId);
    }
}

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const lat = Number(searchParams.get("lat"));
    const lon = Number(searchParams.get("lon"));
    const radiusMi = Number(searchParams.get("radiusMi") ?? 10);
    const category = searchParams.get("category") ?? "All";

    if (!lat || !lon) {
        return NextResponse.json({ error: "lat/lon required" }, { status: 400 });
    }

    const radiusMeters = radiusMi * 1609.34;
    const query = buildQuery(lat, lon, radiusMeters);
    const body = `data=${encodeURIComponent(query)}`;

    try {
        // Promise.any resolves as soon as ANY endpoint succeeds, ignoring the rest.
        // If ALL fail, it throws an AggregateError containing every individual error.
        const places = await Promise.any(
            OVERPASS_ENDPOINTS.map((endpoint) => fetchFromEndpoint(endpoint, body, lat, lon, category))
        );
        return NextResponse.json({ places });
    } catch (err) {
        const aggregate = err as AggregateError;
        const message =
            aggregate?.errors?.[aggregate.errors.length - 1]?.message ??
            "All Overpass endpoints failed";
        return NextResponse.json({ error: message }, { status: 502 });
    }
}