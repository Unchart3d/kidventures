"use client";

import BottomNav from "@/components/BottomNav";
import LocationPill from "@/components/LocationPill";
import DatePills from "@/components/DatePills";
import CategoryChips from "@/components/CategoryChips";
import EventCard from "@/components/EventCard";
import PlaceRow from "@/components/PlaceRow";
import MovieCard from "@/components/MovieCard";
import { Trees, BookOpen, Waves } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function Home() {
  const { settings, update } = useSettings();
  const router = useRouter();
  const [movies, setMovies] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/movies/featured")
      .then((res) => res.json())
      .then((data: { movies: any[] }) => {
        console.log("movies data:", data);
        setMovies(data.movies ?? []);
      });
  }, []);

  return (
    <div className="flex flex-col min-h-screen w-full pb-16" style={{ background: "var(--bg)" }}>

      {/* Header */}
      <div className="w-full px-4 pt-4 pb-3" style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
        <div className="flex justify-between items-center mb-3">
          <span className="text-xl" style={{ fontFamily: "var(--font-serif)", color: "var(--purple-dark)" }}>
            Kidventure
          </span>
          <LocationPill location={settings.location.label} onClick={() => router.push("/settings")} />
        </div>
        <DatePills active={settings.activeDate} onChange={(val) => update({ activeDate: val })} />
      </div>

      {/* Category Chips */}
      <div className="w-full">
        <CategoryChips active={settings.activeCategory} onChange={(val) => update({ activeCategory: val })} />
      </div>

      {/* Events Section */}
      <div className="w-full px-4 mt-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium" style={{ color: "var(--text)" }}>Upcoming Events</span>
          <span className="text-xs cursor-pointer" style={{ color: "var(--purple-mid)" }}>See all</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          <EventCard tag="MUSIC" title="Kids Summer Jam" location="Waukee Park" date="Today · 2PM" price="Free" color="purple" />
          <EventCard tag="ART" title="Family Art Day" location="Arts Center" date="Sat · 10AM" price="$5" color="teal" />
          <EventCard tag="THEATRE" title="Storytime Show" location="Library" date="Today · 4PM" price="Free" color="coral" />
        </div>
      </div>

      {/* Places Section */}
      <div className="w-full px-4 mt-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium" style={{ color: "var(--text)" }}>Nearby Places</span>
          <span className="text-xs cursor-pointer" style={{ color: "var(--purple-mid)" }}>See all</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
          <PlaceRow name="Veteran's Memorial Park" distance="0.4 mi away" color="green" icon={<Trees size={16} />} />
          <PlaceRow name="Waukee Public Library" distance="1.1 mi away" color="blue" icon={<BookOpen size={16} />} />
          <PlaceRow name="Timberline Pool" distance="2.3 mi away" color="pink" icon={<Waves size={16} />} />
        </div>
      </div>

      {/* Movies Section */}
      <div className="w-full px-4 mt-4 pb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium" style={{ color: "var(--text)" }}>Movies for Kids</span>
          <Link href="/movies" className="text-xs cursor-pointer" style={{ color: "var(--purple-mid)" }}>
            See all
          </Link>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              id={movie.id}
              title={movie.title}
              rating={Math.round(movie.rating * 10) / 10}
              posterPath={movie.posterPath}
            />
          ))}
        </div>
      </div>

      <BottomNav active="Home" />
    </div>
  );
}