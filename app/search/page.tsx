"use client";

import { useEffect, useMemo, useState } from "react";
import { Search as SearchIcon, Sparkles, Trees, BookOpen, MapPin, Film } from "lucide-react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";

const suggestions = [
    { title: "Parks", subtitle: "Nature play and outdoor time", href: "/map" },
    { title: "Storytime", subtitle: "Indoor reading fun", href: "/map" },
    { title: "Family movies", subtitle: "Kid-friendly picks", href: "/movies" },
];

type SearchResult = {
    id: string;
    title: string;
    subtitle: string;
    href: string;
};

export default function SearchPage() {
    const [query, setQuery] = useState("");
    const [events, setEvents] = useState<SearchResult[]>([]);
    const [places, setPlaces] = useState<SearchResult[]>([]);
    const [movies, setMovies] = useState<SearchResult[]>([]);

    useEffect(() => {
        fetch("/api/events?date=Today&category=All&freeOnly=false&indoorOnly=false&maxPrice=200&limit=6")
            .then((res) => res.json())
            .then((data: { events?: Array<{ id: number; title: string; location: string; dateLabel: string; price: string }> }) => {
                setEvents((data.events ?? []).map((event) => ({
                    id: `event-${event.id}`,
                    title: event.title,
                    subtitle: `${event.location} • ${event.dateLabel} • ${event.price}`,
                    href: `/map?eventId=${event.id}`,
                })));
            });

        fetch("/api/parks?lat=41.6105&lon=-93.9893&radiusMi=10&category=All")
            .then((res) => res.json())
            .then((data: { places?: Array<{ id: number; name: string; type: string; distanceMi?: number; lat: number; lon: number }> }) => {
                setPlaces((data.places ?? []).slice(0, 6).map((place) => ({
                    id: `place-${place.id}`,
                    title: place.name,
                    subtitle: `${place.type.replace(/_/g, " ")} • ${place.distanceMi != null ? `${place.distanceMi.toFixed(1)} mi away` : "nearby"}`,
                    href: `/map?placeId=${place.id}&lat=${place.lat}&lon=${place.lon}`,
                })));
            });

        fetch("/api/movies?limit=6&page=1")
            .then((res) => res.json())
            .then((data: { movies?: Array<{ id: number; title: string; rating: number }> }) => {
                setMovies((data.movies ?? []).map((movie) => ({
                    id: `movie-${movie.id}`,
                    title: movie.title,
                    subtitle: `Movie • ${movie.rating.toFixed(1)} ★`,
                    href: `/movies/${movie.id}`,
                })));
            });
    }, []);

    const content = useMemo(() => [...events, ...places, ...movies], [events, places, movies]);

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase();
        if (!term) return content.slice(0, 8);

        return content.filter((item) =>
            `${item.title} ${item.subtitle}`.toLowerCase().includes(term)
        );
    }, [content, query]);

    return (
        <div className="flex min-h-screen flex-col pb-16" style={{ background: "var(--bg)", color: "var(--text)" }}>
            <div className="px-4 pt-5 pb-4" style={{ background: "linear-gradient(135deg, var(--surface) 0%, rgba(124,111,205,0.08) 100%)" }}>
                <div className="mb-3">
                    <div className="text-[10px] uppercase tracking-[0.24em]" style={{ color: "var(--purple-mid)" }}>
                        Discover more
                    </div>
                    <h1 className="text-xl font-semibold" style={{ fontFamily: "var(--font-serif)" }}>
                        Search
                    </h1>
                </div>

                <label className="flex items-center gap-2 rounded-2xl border px-3 py-3" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                    <SearchIcon size={18} style={{ color: "var(--text-muted)" }} />
                    <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Try parks, events, or movies"
                        className="w-full border-0 bg-transparent text-sm outline-none"
                        style={{ color: "var(--text)" }}
                    />
                </label>
            </div>

            <div className="flex-1 px-4 py-4 space-y-4">
                {!query ? (
                    <>
                        <section className="rounded-2xl border p-3" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                            <div className="mb-2 text-sm font-semibold" style={{ color: "var(--text)" }}>
                                Popular ideas
                            </div>
                            <div className="grid gap-2">
                                {suggestions.map((item) => (
                                    <Link key={item.title} href={item.href} className="flex items-center gap-2 rounded-xl border px-3 py-2" style={{ borderColor: "var(--border)", background: "rgba(124,111,205,0.05)" }}>
                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: "var(--purple-light)", color: "var(--purple-mid)" }}>
                                            {item.title === "Parks" ? <Trees size={16} /> : item.title === "Storytime" ? <BookOpen size={16} /> : <Film size={16} />}
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium" style={{ color: "var(--text)" }}>{item.title}</div>
                                            <div className="text-xs" style={{ color: "var(--text-muted)" }}>{item.subtitle}</div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>

                        <section className="rounded-2xl border p-3" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                            <div className="mb-2 text-sm font-semibold" style={{ color: "var(--text)" }}>
                                Quick picks
                            </div>
                            <div className="space-y-2">
                                {content.map((item) => (
                                    <Link key={item.title} href={item.href} className="flex items-center justify-between rounded-xl border px-3 py-2" style={{ borderColor: "var(--border)" }}>
                                        <div>
                                            <div className="text-sm font-medium" style={{ color: "var(--text)" }}>{item.title}</div>
                                            <div className="text-xs" style={{ color: "var(--text-muted)" }}>{item.subtitle}</div>
                                        </div>
                                        <Sparkles size={15} style={{ color: "var(--purple-mid)" }} />
                                    </Link>
                                ))}
                            </div>
                        </section>
                    </>
                ) : (
                    <section className="rounded-2xl border p-3" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                        <div className="mb-2 text-sm font-semibold" style={{ color: "var(--text)" }}>
                            Results
                        </div>
                        <div className="space-y-2">
                            {filtered.length === 0 ? (
                                <div className="text-sm" style={{ color: "var(--text-muted)" }}>No matches yet.</div>
                            ) : (
                                filtered.map((item) => (
                                    <Link key={item.title} href={item.href} className="flex items-center justify-between rounded-xl border px-3 py-2" style={{ borderColor: "var(--border)" }}>
                                        <div>
                                            <div className="text-sm font-medium" style={{ color: "var(--text)" }}>{item.title}</div>
                                            <div className="text-xs" style={{ color: "var(--text-muted)" }}>{item.subtitle}</div>
                                        </div>
                                        <MapPin size={15} style={{ color: "var(--purple-mid)" }} />
                                    </Link>
                                ))
                            )}
                        </div>
                    </section>
                )}
            </div>

            <BottomNav active="Search" />
        </div>
    );
}
