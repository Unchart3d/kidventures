import Image from "next/image";
import { Bookmark, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSavedItems } from "@/hooks/useSavedItems";

type MovieCardProps = {
    id: number;
    title: string;
    rating: number;
    posterPath?: string;
};

export default function MovieCard({ id, title, rating, posterPath }: MovieCardProps) {
    const router = useRouter();
    const { isSaved, toggleSaved } = useSavedItems();
    const saved = isSaved(String(id), "movie");

    const handleCardClick = () => {
        router.push(`/movies/${id}`);
    };

    return (
        <div className="w-full cursor-pointer" onClick={handleCardClick}>
            <div className="relative w-full aspect-[2/3] rounded-lg overflow-hidden"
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
                <button
                    type="button"
                    onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        toggleSaved({
                            id: String(id),
                            type: "movie",
                            title,
                            subtitle: `${rating} ★`,
                            href: `/movies/${id}`,
                        });
                    }}
                    className="absolute top-1.5 right-1.5 rounded-lg p-1"
                    style={{ background: "rgba(255,255,255,0.9)", color: saved ? "var(--purple-mid)" : "var(--text-muted)" }}
                >
                    <Bookmark size={12} fill={saved ? "currentColor" : "none"} />
                </button>
            </div>
            <div className="block" onClick={handleCardClick}>
                <div className="text-[10px] font-medium mt-1 leading-tight" style={{ color: "var(--text)" }}>
                    {title}
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                    <Star size={10} style={{ color: "#BA7517" }} />
                    <span className="text-[9px]" style={{ color: "var(--text-muted)" }}>{rating}</span>
                </div>
            </div>
        </div>
    );
}