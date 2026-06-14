"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Star, Clock, ArrowLeft, Shield, TrendingUp, Film } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import MovieCard from "@/components/MovieCard";

type Provider = { name: string; logo: string };

type Movie = {
    id: number;
    title: string;
    overview: string;
    tagline: string;
    rating: number;
    releaseDate: string;
    runtime: number;
    certification: string;
    posterPath: string;
    backdropPath: string;
    genres: string[];
    streaming: {
        stream: Provider[];
        rent: Provider[];
        buy: Provider[];
    };
    similar: {
        id: number;
        title: string;
        posterPath: string;
        rating: number;
    }[];
};

export default function MovieDetail() {
    const { id } = useParams();
    const router = useRouter();
    const [movie, setMovie] = useState<Movie | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/movies/${id}`)
            .then((res) => res.json())
            .then((data) => {
                setMovie(data.movie);
                setLoading(false);
            });
    }, [id]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen" style={{ background: "var(--bg)" }}>
                <div className="text-sm" style={{ color: "var(--text-muted)" }}>Loading...</div>
            </div>
        );
    }

    if (!movie) {
        return (
            <div className="flex items-center justify-center min-h-screen" style={{ background: "var(--bg)" }}>
                <div className="text-sm" style={{ color: "var(--text-muted)" }}>Movie not found.</div>
            </div>
        );
    }

    const runtime = `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`;
    const fullDate = movie.releaseDate
        ? new Date(movie.releaseDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
        : "Unknown";

    const hasStreaming =
        (movie.streaming?.stream?.length ?? 0) > 0 ||
        (movie.streaming?.rent?.length ?? 0) > 0 ||
        (movie.streaming?.buy?.length ?? 0) > 0;

    return (
        <div className="flex flex-col min-h-screen w-full pb-16" style={{ background: "var(--bg)" }}>

            {/* Backdrop */}
            <div className="relative w-full h-56 md:h-80">
                {movie.backdropPath ? (
                    <Image
                        src={`https://image.tmdb.org/t/p/w1280${movie.backdropPath}`}
                        alt={movie.title}
                        fill
                        className="object-cover"
                    />
                ) : (
                    <div className="w-full h-full" style={{ background: "var(--purple-light)" }} />
                )}
                <div className="absolute inset-0"
                    style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.3), var(--bg))" }} />
                <button
                    onClick={() => router.back()}
                    className="absolute top-4 left-4 w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(0,0,0,0.5)" }}
                >
                    <ArrowLeft size={18} style={{ color: "#fff" }} />
                </button>
            </div>

            <div className="w-full px-4 -mt-8 relative z-10">

                {/* Poster + Title */}
                <div className="flex gap-4 mb-4">
                    <div className="flex-shrink-0 w-24 h-36 rounded-xl overflow-hidden shadow-lg"
                        style={{ border: "1px solid var(--border)" }}>
                        {movie.posterPath ? (
                            <Image
                                src={`https://image.tmdb.org/t/p/w300${movie.posterPath}`}
                                alt={movie.title}
                                width={96}
                                height={144}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full" style={{ background: "var(--purple-light)" }} />
                        )}
                    </div>
                    <div className="flex flex-col justify-end pb-1">
                        <h1 className="text-lg font-semibold leading-tight mb-1" style={{ color: "var(--text)" }}>
                            {movie.title}
                        </h1>
                        {movie.tagline && (
                            <p className="text-xs italic mb-2" style={{ color: "var(--text-hint)" }}>{movie.tagline}</p>
                        )}
                        <div className="flex flex-wrap gap-1">
                            {movie.genres.map((genre) => (
                                <span key={genre} className="text-[10px] px-2 py-0.5 rounded-full"
                                    style={{ background: "var(--purple-light)", color: "var(--purple-dark)", border: "1px solid var(--purple)" }}>
                                    {genre}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="flex gap-2 mb-4">
                    <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl flex-1 justify-center"
                        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                        <Star size={13} style={{ color: "#BA7517" }} />                                    {/* Movie IMDB Rating */}
                        <span className="text-sm font-medium" style={{ color: "var(--text)" }}>
                            {Math.round(movie.rating * 10) / 10}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl flex-1 justify-center"
                        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                        <Clock size={13} style={{ color: "var(--purple-mid)" }} />                           {/* Movie Duration */}
                        <span className="text-sm font-medium" style={{ color: "var(--text)" }}>{runtime}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl flex-1 justify-center"
                        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                        <Shield size={13} style={{ color: "var(--purple-mid)" }} />                           {/* Movie Rating */}
                        <span className="text-sm font-medium" style={{ color: "var(--text)" }}>{movie.certification}</span>
                    </div>
                </div>

                {/* Release Date */}
                <div className="mb-4 px-4 py-3 rounded-xl flex justify-between items-center"
                    style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                    <span className="text-xs" style={{ color: "var(--text-hint)" }}>Release Date</span>
                    <span className="text-xs" style={{ color: "var(--text)" }}>{fullDate}</span>
                </div>

                {/* Overview */}
                <div className="mb-4 p-4 rounded-xl" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                    <div className="text-xs font-semibold mb-2" style={{ color: "var(--purple-mid)" }}>OVERVIEW</div>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{movie.overview}</p>
                </div>

                {/* Where to Watch */}
                <div className="mb-4 p-4 rounded-xl" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                    <div className="flex items-center gap-2 mb-3">
                        <Film size={13} style={{ color: "var(--purple-mid)" }} />
                        <div className="text-xs font-semibold" style={{ color: "var(--purple-mid)" }}>WHERE TO WATCH</div>
                    </div>
                    {hasStreaming ? (
                        <div className="flex flex-col gap-4">

                            {movie.streaming?.stream?.length > 0 && (
                                <div>
                                    <div className="text-xs mb-2" style={{ color: "var(--text-hint)" }}>Stream</div>
                                    <div className="flex flex-wrap gap-3">
                                        {movie.streaming.stream.map((p) => (
                                            <div key={p.name} className="flex items-center gap-2">
                                                <Image src={`https://image.tmdb.org/t/p/w92${p.logo}`} alt={p.name} width={32} height={32} className="rounded-lg" />
                                                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{p.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {movie.streaming?.rent?.length > 0 && (
                                <div>
                                    <div className="text-xs mb-2" style={{ color: "var(--text-hint)" }}>Rent</div>
                                    <div className="flex flex-wrap gap-3">
                                        {movie.streaming.rent.map((p) => (
                                            <div key={p.name} className="flex items-center gap-2">
                                                <Image src={`https://image.tmdb.org/t/p/w92${p.logo}`} alt={p.name} width={32} height={32} className="rounded-lg" />
                                                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{p.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {movie.streaming?.buy?.length > 0 && (
                                <div>
                                    <div className="text-xs mb-2" style={{ color: "var(--text-hint)" }}>Buy</div>
                                    <div className="flex flex-wrap gap-3">
                                        {movie.streaming.buy.map((p) => (
                                            <div key={p.name} className="flex items-center gap-2">
                                                <Image src={`https://image.tmdb.org/t/p/w92${p.logo}`} alt={p.name} width={32} height={32} className="rounded-lg" />
                                                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{p.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </div>
                    ) : (
                        <p className="text-sm" style={{ color: "var(--text-hint)" }}>
                            Not currently available on streaming in the US.
                        </p>
                    )}
                </div>

                {/* Similar Movies */}
                {movie.similar.length > 0 && (
                    <div className="mb-4 p-4 rounded-xl" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                        <div className="text-xs font-semibold mb-3" style={{ color: "var(--purple-mid)" }}>SIMILAR MOVIES</div>
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2">
                            {movie.similar.map((m) => (
                                <MovieCard
                                    key={m.id}
                                    id={m.id}
                                    title={m.title}
                                    rating={Math.round(m.rating * 10) / 10}
                                    posterPath={m.posterPath}
                                />
                            ))}
                        </div>
                    </div>
                )}

            </div>

            <BottomNav active="Home" />
        </div>
    );
}