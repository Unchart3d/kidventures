import { MapPin } from "lucide-react";

type EventCardProps = {
    tag: string;
    title: string;
    location: string;
    date: string;
    price: string;
    color: "purple" | "teal" | "amber" | "coral";
};

const colorMap = {
    purple: { bg: "#2a2760", tag: "var(--purple-mid)" },
    teal: { bg: "#0a3028", tag: "#0F6E56" },
    amber: { bg: "#3a2008", tag: "#854F0B" },
    coral: { bg: "#3a1008", tag: "#993C1D" },
};

export default function EventCard({ tag, title, location, date, price, color }: EventCardProps) {
    const colors = colorMap[color];

    return (
        <div
            className="w-full rounded-xl overflow-hidden cursor-pointer"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
            <div
                className="w-full h-18 flex items-center justify-center"
                style={{ background: colors.bg, height: "72px" }}
            />
            <div className="p-2">
                <div className="text-[9px] font-medium mb-0.5" style={{ color: colors.tag }}>
                    {tag}
                </div>
                <div className="text-[11px] font-medium leading-tight mb-1" style={{ color: "var(--text)" }}>
                    {title}
                </div>
                <div className="flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
                    <MapPin size={11} />
                    <span className="text-[10px]">{location}</span>
                </div>
                <div className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {date} · {price}
                </div>
            </div>
        </div>
    );
}