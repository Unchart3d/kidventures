import { Bookmark, ChevronRight, Info, Map, MapPin } from "lucide-react";
import { useSavedItems } from "@/hooks/useSavedItems";

type PlaceRowProps = {
    id?: number;
    name: string;
    distance: string;
    color: "green" | "blue" | "pink" | "purple";
    icon: React.ReactNode;
    description?: string;
    details?: string;
    onOpenMap?: () => void;
    onShowDetails?: () => void;
};

const colorMap = {
    green: { bg: "#1a3a0a", icon: "#3B6D11" },
    blue: { bg: "#0a1f3a", icon: "#185FA5" },
    pink: { bg: "#3a0a1a", icon: "#993556" },
    purple: { bg: "#2a2760", icon: "#7C6FCD" },
};

export default function PlaceRow({ id, name, distance, color, icon, description, details, onOpenMap, onShowDetails }: PlaceRowProps) {
    const colors = colorMap[color];
    const { isSaved, toggleSaved } = useSavedItems();
    const saved = id != null && isSaved(String(id), "place");

    return (
        <div
            className="relative flex flex-col gap-2 rounded-xl px-3 py-3 w-full"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
            <div className="flex items-center gap-3">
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
                <button
                    type="button"
                    onClick={(event) => {
                        event.stopPropagation();
                        if (id == null) return;
                        toggleSaved({
                            id: String(id),
                            type: "place",
                            title: name,
                            subtitle: distance,
                            href: `/map?placeId=${id}`,
                        });
                    }}
                    className="rounded-lg p-1"
                    style={{ background: "var(--surface-2)", color: saved ? "var(--purple-mid)" : "var(--text-muted)" }}
                >
                    <Bookmark size={13} fill={saved ? "currentColor" : "none"} />
                </button>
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
                <ChevronRight size={15} style={{ color: "var(--text-hint)" }} />
            </div>
        </div>
    );
}