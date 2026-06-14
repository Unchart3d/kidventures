import { NextResponse } from "next/server";

const TMDB_BASE = "https://api.themoviedb.org/3";
const ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN;

const headers = {
    Authorization: `Bearer ${ACCESS_TOKEN}`,
    "Content-Type": "application/json",
};

const params = "certification_country=US&certification.lte=PG&sort_by=popularity.desc&include_adult=false&with_genres=16,10751&language=en-US";

export async function GET() {
    try {
        const [res1, res2] = await Promise.all([
            fetch(`${TMDB_BASE}/discover/movie?${params}&page=1`, { headers }),
            fetch(`${TMDB_BASE}/discover/movie?${params}&page=2`, { headers }),
        ]);

        const [data1, data2] = await Promise.all([
            res1.json(),
            res2.json(),
        ]);

        const combined = [...(data1.results ?? []), ...(data2.results ?? [])];

        const movies = combined.slice(0, 24).map((movie: any) => ({
            id: movie.id,
            title: movie.title,
            rating: movie.vote_average,
            posterPath: movie.poster_path,
            releaseDate: movie.release_date,
            overview: movie.overview,
        }));

        return NextResponse.json({ movies });
    } catch (error) {
        console.error("TMDB featured error:", error);
        return NextResponse.json({ error: "Failed to fetch movies" }, { status: 500 });
    }
}