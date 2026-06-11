import { Trees, CalendarDays, Film, Laugh, BookOpen, Waves } from "lucide-react";

type CategoryChipsProps = {
    active: string;
    onChange: (category: string) => void;
};

const categories = [
    { name: "All", icon: <Laugh size={13} /> },
    { name: "Parks", icon: <Trees size={13} /> },
    { name: "Events", icon: <CalendarDays size={13} /> },
    { name: "Movies", icon: <Film size={13} /> },
    { name: "Libraries", icon: <BookOpen size={13} /> },
    { name: "Pools", icon: <Waves size={13} /> },
];

export default function CategoryChips({ active, onChange }: CategoryChipsProps) {
    return (
        <div className="flex justify-between w-full px-3 pt-2">
            {categories.map((cat) => (
                <button
                    key={cat.name}
                    onClick={() => onChange(cat.name)}
                    className="flex-1 mx-1 flex items-center justify-center gap-1 py-1.5 md:py-2.5 rounded-full text-[11px] md:text-xs cursor-pointer"
                    style={{
                        background: active === cat.name ? "var(--purple-light)" : "var(--surface)",
                        color: active === cat.name ? "var(--purple-dark)" : "var(--text-muted)",
                        border: active === cat.name ? "1px solid var(--purple)" : "1px solid var(--border)",
                    }}
                >
                    {cat.icon}
                    {cat.name}
                </button>
            ))}
        </div>
    );
}