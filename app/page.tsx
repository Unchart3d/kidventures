"use client";

import BottomNav from "@/components/BottomNav";
import LocationPill from "@/components/LocationPill";
import DatePills from "@/components/DatePills";
import CategoryChips from "@/components/CategoryChips";
import EventCard from "@/components/EventCard";
import PlaceRow from "@/components/PlaceRow";
import MovieCard from "@/components/MovieCard";
import { Trees, Waves, BookOpen } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePlaces } from "@/hooks/usePlaces";

type EventItem = {
  id: number;
  tag: string;
  title: string;
  location: string;
  dateLabel: string;
  price: string;
  color: "purple" | "teal" | "amber" | "coral";
  description: string;
  details: string;
  lat: number;
  lon: number;
};

type DetailModalItem = {
  title: string;
  body: string;
  kind: "event" | "place";
};

export default function Home() {
  const { settings, update } = useSettings();
  const router = useRouter();
  const [movies, setMovies] = useState<any[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [activeDetail, setActiveDetail] = useState<DetailModalItem | null>(null);

  const { places, loading: placesLoading } = usePlaces({
    lat: settings.location.lat,
    lon: settings.location.lon,
    radiusMi: settings.radius,
    category: settings.activeCategory,
  });

  useEffect(() => {
    fetch("/api/movies/featured")
      .then((res) => res.json())
      .then((data: { movies: any[] }) => {
        setMovies(data.movies ?? []);
      });
  }, []);

  useEffect(() => {
    setEventsLoading(true);
    const params = new URLSearchParams({
      date: settings.activeDate,
      category: settings.activeCategory,
      freeOnly: String(settings.freeOnly),
      indoorOnly: String(settings.indoorOnly),
      maxPrice: String(settings.maxPrice),
    });

    fetch(`/api/events?${params.toString()}`)
      .then((res) => res.json())
      .then((data: { events?: EventItem[] }) => {
        setEvents(data.events ?? []);
      })
      .finally(() => setEventsLoading(false));
  }, [settings.activeDate, settings.activeCategory, settings.freeOnly, settings.indoorOnly, settings.maxPrice]);

  const visiblePlaces = useMemo(() => {
    return places.filter((place) => {
      switch (settings.activeCategory) {
        case "Parks":
          return ["park", "playground", "zoo", "aquarium", "theme_park"].includes(place.type);
        case "Pools":
          return ["pool", "water_park"].includes(place.type);
        case "Libraries":
          return place.type === "library";
        default:
          return true;
      }
    });
  }, [places, settings.activeCategory]);

  const visibleMovies = useMemo(() => {
    return movies.slice(0, 24);
  }, [movies]);

  function getPlaceIcon(type: string) {
    if (type === "pool") return <Waves size={16} />;
    if (type === "library") return <BookOpen size={16} />;
    return <Trees size={16} />;
  }

  function getPlaceColor(type: string): "green" | "blue" | "pink" | "purple" {
    if (type === "pool") return "blue";
    if (type === "library") return "blue";
    return "green";
  }

  return (
    <div className="flex flex-col min-h-screen w-full pb-16" style={{ background: "var(--bg)" }}>
      <div className="w-full px-4 pt-4 pb-4" style={{ background: "linear-gradient(135deg, var(--surface) 0%, rgba(124, 111, 205, 0.08) 100%)", borderBottom: "1px solid var(--border)" }}>
        <div className="flex justify-between items-center mb-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.24em]" style={{ color: "var(--purple-mid)" }}>
              Family plans made easy
            </div>
            <span className="text-xl" style={{ fontFamily: "var(--font-serif)", color: "var(--purple-dark)" }}>
              Kidventure
            </span>
          </div>
          <LocationPill location={settings.location.label} onClick={() => router.push("/settings")} />
        </div>
        <DatePills active={settings.activeDate} onChange={(val) => update({ activeDate: val })} />
      </div>

      <div className="w-full px-3 pt-3">
        <CategoryChips active={settings.activeCategory} onChange={(val) => update({ activeCategory: val })} />
      </div>

      <div className="w-full px-4 mt-4 space-y-4">
        <section className="rounded-2xl border p-3" style={{ background: "var(--surface)", borderColor: "var(--border)", boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}>
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>
              {settings.activeCategory === "All" ? "Upcoming Events" : `${settings.activeCategory} Picks`}
            </span>
            <Link href="/search" className="text-xs font-medium cursor-pointer" style={{ color: "var(--purple-mid)" }}>
              See all
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {eventsLoading ? (
              <span className="text-xs col-span-full" style={{ color: "var(--text-muted)" }}>
                Loading events...
              </span>
            ) : events.length === 0 ? (
              <span className="text-xs col-span-full" style={{ color: "var(--text-muted)" }}>
                No events match these filters right now.
              </span>
            ) : (
              events.map((event) => (
                <EventCard
                  key={event.id}
                  id={event.id}
                  tag={event.tag}
                  title={event.title}
                  location={event.location}
                  date={event.dateLabel}
                  price={event.price}
                  color={event.color}
                  description={event.description}
                  details={event.details}
                  onClick={() => router.push(`/map?eventId=${event.id}&lat=${event.lat}&lon=${event.lon}`)}
                  onOpenMap={() => router.push(`/map?eventId=${event.id}&lat=${event.lat}&lon=${event.lon}`)}
                  onShowDetails={() => setActiveDetail({ kind: "event", title: event.title, body: event.description || event.details })}
                />
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border p-3" style={{ background: "var(--surface)", borderColor: "var(--border)", boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}>
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>Nearby Places</span>
            <Link href="/map" className="text-xs font-medium cursor-pointer" style={{ color: "var(--purple-mid)" }}>
              See all
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
            {placesLoading ? (
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>Loading nearby places...</span>
            ) : visiblePlaces.length === 0 ? (
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>No places match this category nearby.</span>
            ) : (
              visiblePlaces.slice(0, 6).map((place) => (
                <div key={place.id}>
                  <PlaceRow
                    id={place.id}
                    name={place.name}
                    distance={
                      place.distanceMi != null
                        ? place.distanceMi < 0.1
                          ? "Nearby"
                          : `${place.distanceMi.toFixed(1)} mi away`
                        : ""
                    }
                    color={getPlaceColor(place.type)}
                    icon={getPlaceIcon(place.type)}
                    description={place.tags?.["addr:street"] ? `Near ${place.tags["addr:street"]}` : `A nearby ${place.type.replace(/_/g, " ")} spot for family time.`}
                    details={place.distanceMi != null ? `${place.distanceMi.toFixed(1)} mi away` : "Local favorite"}
                    onOpenMap={() => router.push(`/map?placeId=${place.id}&lat=${place.lat}&lon=${place.lon}`)}
                    onShowDetails={() => setActiveDetail({ kind: "place", title: place.name, body: place.tags?.["addr:street"] ? `Near ${place.tags["addr:street"]}` : `A nearby ${place.type.replace(/_/g, " ")} spot for family time.` })}
                  />
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border p-3 pb-4" style={{ background: "var(--surface)", borderColor: "var(--border)", boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}>
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>Movies for Kids</span>
            <Link href="/movies" className="text-xs font-medium cursor-pointer" style={{ color: "var(--purple-mid)" }}>
              See all
            </Link>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2">
            {visibleMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                id={movie.id}
                title={movie.title}
                rating={Math.round(movie.rating * 10) / 10}
                posterPath={movie.posterPath}
              />
            ))}
          </div>
        </section>
      </div>

      {activeDetail ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onClick={() => setActiveDetail(null)}>
          <div className="w-full max-w-sm rounded-2xl border p-4 shadow-2xl" style={{ background: "var(--surface)", borderColor: "var(--border)" }} onClick={(event) => event.stopPropagation()}>
            <div className="mb-2 text-sm font-semibold" style={{ color: "var(--text)" }}>
              {activeDetail.title}
            </div>
            <div className="text-[12px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {activeDetail.body}
            </div>
            <button
              type="button"
              onClick={() => setActiveDetail(null)}
              className="mt-3 rounded-lg px-3 py-1.5 text-[11px] font-medium"
              style={{ background: "rgba(124,111,205,0.12)", color: "var(--purple-mid)" }}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}

      <BottomNav active="Home" />
    </div>
  );
}