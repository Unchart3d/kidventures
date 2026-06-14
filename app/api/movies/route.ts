import { NextResponse } from "next/server";

const TMDB_BASE = "https://api.themoviedb.org/3";
const ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN;

const headers = {
    Authorization: `Bearer ${ACCESS_TOKEN}`,
    "Content-Type": "application/json",
};

const params = "certification_country=US&certification.lte=PG&sort_by=popularity.desc&include_adult=false&with_genres=16,10751&language=en-US";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get("page") || "1";
    const limit = searchParams.get("limit");

    try {
        const res = await fetch(`${TMDB_BASE}/discover/movie?${params}&page=${page}`, { headers });
        const data = await res.json();

        if (!data.results) {
            return NextResponse.json({ error: "No results from TMDB", detail: data }, { status: 500 });
        }

        const movies = (limit ? data.results.slice(0, Number(limit)) : data.results).map((movie: any) => ({
            id: movie.id,
            title: movie.title,
            rating: movie.vote_average,
            posterPath: movie.poster_path,
            releaseDate: movie.release_date,
            overview: movie.overview,
        }));

        return NextResponse.json({ movies, totalPages: data.total_pages });
    } catch (error) {
        console.error("TMDB error:", error);
        return NextResponse.json({ error: "Failed to fetch movies" }, { status: 500 });
    }
}