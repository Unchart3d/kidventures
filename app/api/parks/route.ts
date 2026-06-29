const OVERPASS_ENDPOINTS = [
    'https://overpass-api.de/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
];

export type PlaceType = 'playground' | 'park' | 'pool' | 'library';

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
    return `
    [out:json][timeout:25];
    (
        node["leisure"="playground"](around:${radiusMeters},${lat},${lon});
        node["leisure"="park"](around:${radiusMeters},${lat},${lon});
        node["amenity"="swimming_pool"]["access"!="private"](around:${radiusMeters},${lat},${lon});
        way["leisure"="playground"](around:${radiusMeters},${lat},${lon});
        way["leisure"="park"](around:${radiusMeters},${lat},${lon});   
    );
    out center tags;
    `;
}

function getCenter(element: any): { lat: number; lon: number } {
    // ways return a 'center' object; nodes have direct lat/lon
    if (element.center) return { lat: element.center.lat, lon: element.center.lon };
    return { lat: element.lat, lon: element.lon };
}

function classifyType(tags: Record<string, string>): PlaceType {
    if (tags.leisure === 'playground') return 'playground';
    if (tags.amenity === 'swimming_pool') return 'pool';
    return 'park';
}

function haversineMi(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 3958.8; // Earth radius in miles
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function fetchNearbyParks(
    lat: number,
    lon: number,
    radiusMi = 10
): Promise<Place[]> {
    const radiusMeters = radiusMi * 1609.34;
    const query = buildQuery(lat, lon, radiusMeters);
    const body = `data=${encodeURIComponent(query)}`;

    let lastError: Error | null = null;

    for (const endpoint of OVERPASS_ENDPOINTS) {
        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body,
            });

            // Overpass sometimes returns HTML error pages
            const contentType = res.headers.get('content-type') ?? '';
            if (!res.ok || !contentType.includes('json')) {
                throw new Error(`Non-JSON response from ${endpoint}`);
            }

            const data = await res.json();

            const places: Place[] = data.elements
                .filter((el: any) => el.tags?.name) // skip unnamed blobs
                .map((el: any) => {
                    const { lat: elLat, lon: elLon } = getCenter(el);
                    return {
                        id: el.id,
                        name: el.tags.name,
                        type: classifyType(el.tags),
                        lat: elLat,
                        lon: elLon,
                        distanceMi: haversineMi(lat, lon, elLat, elLon),
                        tags: el.tags,
                    };
                })
                .sort((a: Place, b: Place) => (a.distanceMi ?? 0) - (b.distanceMi ?? 0));

            return places;
        } catch (err) {
            lastError = err as Error;
            console.warn(`Overpass endpoint failed: ${endpoint}`, err);
        }
    }

    throw lastError ?? new Error('All Overpass endpoints failed');
}