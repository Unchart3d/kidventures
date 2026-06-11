import Image from "next/image";
import { Star } from "lucide-react";

type MovieCardProps = {
    title: string;
    rating: number;
    posterPath?: string;
};

export default function MovieCard({ title, rating, posterPath }: MovieCardProps) {
    return (
        <div className="w-full cursor-pointer">
            <div className="w-full aspect-[2/3] rounded-lg overflow-hidden"
                style={{ border: "1px solid var(--border)" }}>
                {posterPath ? (
                    <Image
                        src={`https://image.tmdb.org/t/p/w300${posterPath}`}
                        alt={title}
                        width={80}
                        height={112}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full" style={{ background: "#2a2760" }} />
                )}
            </div>
            <div className="text-[10px] font-medium mt-1 leading-tight"
                style={{ color: "var(--text)" }}>
                {title}
            </div>
            <div className="flex items-center gap-1 mt-0.5">
                <Star size={10} style={{ color: "#BA7517" }} />
                <span className="text-[9px]" style={{ color: "var(--text-muted)" }}>
                    {rating}
                </span>
            </div>
        </div>
    );
}