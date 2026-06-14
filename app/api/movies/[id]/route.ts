import { NextResponse } from "next/server";

const TMDB_BASE = "https://api.themoviedb.org/3";
const ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN;

const headers = {
    Authorization: `Bearer ${ACCESS_TOKEN}`,
    "Content-Type": "application/json",
};

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    try {
        const detailRes = await fetch(
            `${TMDB_BASE}/movie/${id}?language=en-US&append_to_response=releases`,
            { headers }
        );
        const detail = await detailRes.json();

        const genres = detail.genres?.map((g: any) => g.id).join(",") || "";

        const [watchRes, similarRes] = await Promise.all([
            fetch(`${TMDB_BASE}/movie/${id}/watch/providers`, { headers }),
            fetch(
                `${TMDB_BASE}/discover/movie?with_genres=${genres}&certification_country=US&certification.lte=PG&sort_by=popularity.desc&include_adult=false&language=en-US&page=1`,
                { headers }
            ),
        ]);

        const [watchData, similarData] = await Promise.all([
            watchRes.json(),
            similarRes.json(),
        ]);

        const releases = detail.releases?.countries?.find((c: any) => c.iso_3166_1 === "US");
        const certification = releases?.certification || "NR";

        const usProviders = watchData.results?.US;
        const streaming = {
            stream: usProviders?.flatrate?.map((p: any) => ({ name: p.provider_name, logo: p.logo_path })) || [],
            rent: usProviders?.rent?.map((p: any) => ({ name: p.provider_name, logo: p.logo_path })) || [],
            buy: usProviders?.buy?.map((p: any) => ({ name: p.provider_name, logo: p.logo_path })) || [],
        };

        const similar = similarData.results
            ?.filter((m: any) => m.id !== Number(id) && m.poster_path)
            .slice(0, 12)
            .map((m: any) => ({
                id: m.id,
                title: m.title,
                posterPath: m.poster_path,
                rating: m.vote_average,
            })) || [];

        const movie = {
            id: detail.id,
            title: detail.title,
            overview: detail.overview,
            tagline: detail.tagline || "",
            rating: detail.vote_average,
            popularity: Math.round(detail.popularity),
            releaseDate: detail.release_date,
            runtime: detail.runtime,
            certification,
            posterPath: detail.poster_path,
            backdropPath: detail.backdrop_path,
            genres: detail.genres?.map((g: any) => g.name) || [],
            streaming,
            similar,
        };

        return NextResponse.json({ movie });
    } catch (error) {
        console.error("TMDB detail error:", error);
        return NextResponse.json({ error: "Failed to fetch movie" }, { status: 500 });
    }
}