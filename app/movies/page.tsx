"use client";

import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import MovieCard from "@/components/MovieCard";

type Movie = {
    id: number;
    title: string;
    rating: number;
    posterPath: string;
    releaseDate: string;
    overview: string;
};

export default function MoviesPage() {
    const router = useRouter();
    const [movies, setMovies] = useState<Movie[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const fetchMovies = async (pageNum: number) => {
        setLoading(true);
        try {
            const pageRequests = await Promise.all([
                fetch(`/api/movies?page=${pageNum * 6 - 5}`).then(r => r.json()),
                fetch(`/api/movies?page=${pageNum * 6 - 4}`).then(r => r.json()),
                fetch(`/api/movies?page=${pageNum * 6 - 3}`).then(r => r.json()),
                fetch(`/api/movies?page=${pageNum * 6 - 2}`).then(r => r.json()),
                fetch(`/api/movies?page=${pageNum * 6 - 1}`).then(r => r.json()),
                fetch(`/api/movies?page=${pageNum * 6}`).then(r => r.json()),
            ]);

            const combined = pageRequests.flatMap(data => data.movies ?? []).slice(0, 120);
            const totalPages = pageRequests[0]?.totalPages ?? 1;

            if (pageNum === 1) {
                setMovies(combined);
            } else {
                setMovies((prev) => [...prev, ...combined]);
            }

            if (pageNum * 6 >= totalPages) setHasMore(false);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovies(1);
    }, []);

    const loadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchMovies(nextPage);
    };

    return (
        <div className="flex flex-col min-h-screen w-full pb-16" style={{ background: "var(--bg)" }}>

            {/* Header */}
            <div className="w-full px-4 pt-4 pb-3 sticky top-0 z-10"
                style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
                <div className="flex items-center gap-3">
                    <button onClick={() => router.back()}>
                        <ArrowLeft size={20} style={{ color: "var(--text)" }} />
                    </button>
                    <span className="text-xl" style={{ fontFamily: "var(--font-serif)", color: "var(--purple-dark)" }}>
                        Movies for Kids
                    </span>
                </div>
            </div>

            {/* Grid */}
            <div className="w-full px-4 py-4">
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

                {hasMore && (
                    <button
                        onClick={loadMore}
                        disabled={loading}
                        className="w-full py-3 rounded-xl text-sm font-medium mt-4"
                        style={{
                            background: loading ? "var(--surface-2)" : "var(--purple-light)",
                            color: loading ? "var(--text-hint)" : "var(--purple-dark)",
                            border: "1px solid var(--border)",
                        }}
                    >
                        {loading ? "Loading..." : "Load More"}
                    </button>
                )}
            </div>

            <BottomNav active="Home" />
        </div>
    );
}