"use client";

import Link from "next/link";
import { Bookmark, CalendarDays, MapPin, Film, Sparkles, Trash2 } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { useSavedItems } from "@/hooks/useSavedItems";

export default function SavedPage() {
    const { savedItems, removeSaved } = useSavedItems();

    return (
        <div className="flex min-h-screen flex-col pb-16" style={{ background: "var(--bg)", color: "var(--text)" }}>
            <div className="px-4 pt-5 pb-4" style={{ background: "linear-gradient(135deg, var(--surface) 0%, rgba(124,111,205,0.08) 100%)" }}>
                <div className="mb-3 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: "var(--purple-light)", color: "var(--purple-mid)" }}>
                        <Bookmark size={18} />
                    </div>
                    <div>
                        <div className="text-[10px] uppercase tracking-[0.24em]" style={{ color: "var(--purple-mid)" }}>
                            Your shortlist
                        </div>
                        <h1 className="text-xl font-semibold" style={{ fontFamily: "var(--font-serif)" }}>
                            Saved
                        </h1>
                    </div>
                </div>
            </div>

            <div className="flex-1 px-4 py-4 space-y-3">
                {savedItems.length === 0 ? (
                    <div className="rounded-2xl border p-4 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                        <div className="mb-2 text-sm font-semibold" style={{ color: "var(--text)" }}>
                            Nothing saved yet
                        </div>
                        <div className="text-sm" style={{ color: "var(--text-muted)" }}>
                            Tap the bookmark icon on events, places, or movies to build your personal family plan.
                        </div>
                    </div>
                ) : (
                    savedItems.map((item) => (
                        <div key={`${item.type}-${item.id}`} className="rounded-2xl border p-3" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                            <div className="flex items-start justify-between gap-3">
                                <Link href={item.href} className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: "var(--purple-light)", color: "var(--purple-mid)" }}>
                                            {item.type === "movie" ? <Film size={15} /> : item.type === "place" ? <MapPin size={15} /> : <CalendarDays size={15} />}
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold" style={{ color: "var(--text)" }}>{item.title}</div>
                                            <div className="text-xs" style={{ color: "var(--text-muted)" }}>{item.subtitle}</div>
                                        </div>
                                    </div>
                                </Link>
                                <button onClick={() => removeSaved(item.id, item.type)} className="rounded-lg p-2" style={{ background: "var(--surface-2)", color: "var(--text-muted)" }}>
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <BottomNav active="Saved" />
        </div>
    );
}
