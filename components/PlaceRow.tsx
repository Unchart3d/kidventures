import { ChevronRight, MapPin } from "lucide-react";

type PlaceRowProps = {
    name: string;
    distance: string;
    color: "green" | "blue" | "pink" | "purple";
    icon: React.ReactNode;
};

const colorMap = {
    green: { bg: "#1a3a0a", icon: "#3B6D11" },
    blue: { bg: "#0a1f3a", icon: "#185FA5" },
    pink: { bg: "#3a0a1a", icon: "#993556" },
    purple: { bg: "#2a2760", icon: "#7C6FCD" },
};

export default function PlaceRow({ name, distance, color, icon }: PlaceRowProps) {
    const colors = colorMap[color];

    return (
        <div
            className="flex items-center gap-3 rounded-xl px-3 py-3 cursor-pointer w-full"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
            <div
                className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: colors.bg, color: colors.icon }}
            >
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <div className="text-xs font-medium" style={{ color: "var(--text)" }}>
                    {name}
                </div>
                <div className="flex items-center gap-1 mt-0.5" style={{ color: "var(--text-muted)" }}>
                    <MapPin size={11} />
                    <span className="text-[10px]">{distance}</span>
                </div>
            </div>
            <ChevronRight size={15} style={{ color: "var(--text-hint)" }} />
        </div>
    );
}