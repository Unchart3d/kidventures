import { Home, Search, Map, Bookmark, Settings } from "lucide-react";
import Link from "next/link";

const items = [
    { name: "Home", icon: Home, href: "/" },
    { name: "Search", icon: Search, href: "/search" },
    { name: "Map", icon: Map, href: "/map" },
    { name: "Saved", icon: Bookmark, href: "/saved" },
    { name: "Settings", icon: Settings, href: "/settings" },
];

export default function BottomNav({ active }: { active: string }) {
    return (
        <nav
            className="fixed bottom-0 left-0 right-0 flex justify-around items-center px-4 py-3"
            style={{ background: "var(--surface)", borderTop: "1px solid var(--border)" }}
        >
            {items.map((item) => {
                const Icon = item.icon;
                return (
                    <Link
                        key={item.name}
                        href={item.href}
                        className="flex flex-col items-center gap-1 text-xs"
                        style={{ color: active === item.name ? "var(--purple-mid)" : "var(--text-hint)" }}
                    >
                        <Icon size={22} />
                        {item.name}
                    </Link>
                );
            })}
        </nav>
    );
}