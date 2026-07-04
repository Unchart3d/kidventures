import { BookOpen, Bookmark, Info, Map, MapPin, Music2, Palette, PartyPopper, Sparkles, Waves } from "lucide-react";
import { useSavedItems } from "@/hooks/useSavedItems";

type EventCardProps = {
    id?: number;
    tag: string;
    title: string;
    location: string;
    date: string;
    price: string;
    color: "purple" | "teal" | "amber" | "coral";
    description?: string;
    details?: string;
    onClick?: () => void;
    onOpenMap?: () => void;
    onShowDetails?: () => void;
};

const colorMap = {
    purple: { bg: "#2a2760", tag: "var(--purple-mid)" },
    teal: { bg: "#0a3028", tag: "#0F6E56" },
    amber: { bg: "#3a2008", tag: "#854F0B" },
    coral: { bg: "#3a1008", tag: "#993C1D" },
};

function getEventIcon(tag: string) {
    const normalized = tag.toLowerCase();

    if (normalized.includes("music")) return <Music2 size={18} />;
    if (normalized.includes("art")) return <Palette size={18} />;
    if (normalized.includes("movie") || normalized.includes("film")) return <Sparkles size={18} />;
    if (normalized.includes("pool") || normalized.includes("water")) return <Waves size={18} />;
    if (normalized.includes("book") || normalized.includes("story")) return <BookOpen size={18} />;
    if (normalized.includes("play") || normalized.includes("party")) return <PartyPopper size={18} />;
    return <Sparkles size={18} />;
}

export default function EventCard({ id, tag, title, location, date, price, color, description, details, onClick, onOpenMap, onShowDetails }: EventCardProps) {
    const colors = colorMap[color];
    const icon = getEventIcon(tag);
    const { isSaved, toggleSaved } = useSavedItems();
    const saved = id != null && isSaved(String(id), "event");

    return (
        <div
            className="relative w-full rounded-xl overflow-hidden text-left transition-transform duration-200 hover:-translate-y-0.5"
            style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 6px 18px rgba(0,0,0,0.05)" }}
        >
            <div
                className="w-full flex items-center justify-between px-2.5 py-2"
                style={{ background: colors.bg, minHeight: "56px" }}
            >
                <div className="min-w-0 flex-1">
                    <div className="text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: "rgba(255,255,255,0.9)" }}>
                        {tag}
                    </div>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: "rgba(255,255,255,0.16)", color: "#fff" }}>
                    {icon}
                </div>
            </div>
            <div className="p-2.5">
                <div className="flex items-start justify-between gap-2">
                    <div className="text-[11px] font-semibold leading-tight mb-1.5" style={{ color: "var(--text)" }}>
                        {title}
                    </div>
                    <button
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation();
                            if (id == null) return;
                            toggleSaved({
                                id: String(id),
                                type: "event",
                                title,
                                subtitle: `${location} • ${date}`,
                                href: `/map?eventId=${id}`,
                            });
                        }}
                        className="rounded-lg p-1"
                        style={{ background: "var(--surface-2)", color: saved ? "var(--purple-mid)" : "var(--text-muted)" }}
                    >
                        <Bookmark size={12} fill={saved ? "currentColor" : "none"} />
                    </button>
                </div>
                <div className="w-full text-left">
                    <div className="flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
                        <MapPin size={10} />
                        <span className="text-[10px] truncate">{location}</span>
                    </div>
                    <div className="text-[10px] mt-1" style={{ color: "var(--text-muted)" }}>
                        {date} · {price}
                    </div>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation();
                            onOpenMap?.();
                        }}
                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium"
                        style={{ background: "rgba(124,111,205,0.12)", color: "var(--purple-mid)" }}
                    >
                        <Map size={10} />
                        Map
                    </button>
                    <button
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation();
                            onShowDetails?.();
                        }}
                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium"
                        style={{ background: "var(--surface-2)", color: "var(--text-muted)" }}
                    >
                        <Info size={10} />
                        Details
                    </button>
                </div>
            </div>
        </div>
    );
}