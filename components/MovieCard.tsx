import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";

type MovieCardProps = {
    id: number;
    title: string;
    rating: number;
    posterPath?: string;
};

export default function MovieCard({ id, title, rating, posterPath }: MovieCardProps) {
    return (
        <Link href={`/movies/${id}`} className="w-full cursor-pointer">
            <div className="w-full aspect-[2/3] rounded-lg overflow-hidden"
                style={{ border: "1px solid var(--border)" }}>
                {posterPath ? (
                    <Image
                        src={`https://image.tmdb.org/t/p/w500${posterPath}`}
                        alt={title}
                        width={200}
                        height={300}
                        className="w-full h-full object-cover"
                        sizes="(max-width: 640px) 25vw, (max-width: 768px) 16vw, (max-width: 1024px) 12vw, 10vw"
                    />
                ) : (
                    <div className="w-full h-full" style={{ background: "#2a2760" }} />
                )}
            </div>
            <div className="text-[10px] font-medium mt-1 leading-tight" style={{ color: "var(--text)" }}>
                {title}
            </div>
            <div className="flex items-center gap-1 mt-0.5">
                <Star size={10} style={{ color: "#BA7517" }} />
                <span className="text-[9px]" style={{ color: "var(--text-muted)" }}>{rating}</span>
            </div>
        </Link>
    );
}