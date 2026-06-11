import { MapPin, ChevronDown } from "lucide-react";

type LocationPillProps = {
    location: string;
    onClick?: () => void;
};

export default function LocationPill({ location, onClick }: LocationPillProps) {
    return (
        <button
            onClick={onClick}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium"
            style={{
                background: "var(--purple-light)",
                color: "var(--purple-mid)",
                border: "1px solid var(--purple)",
            }}
        >
            <MapPin size={12} />
            {location}
            <ChevronDown size={12} />
        </button>
    );
}