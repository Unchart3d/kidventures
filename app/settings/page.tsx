"use client";

import { useState } from "react";
import { useSettings } from "@/hooks/useSettings";
import BottomNav from "@/components/BottomNav";
import LocationModal from "@/components/LocationModal";
import { ChevronRight, MapPin, Users, Palette, Filter } from "lucide-react";

export default function Settings() {
    const { settings, update, detectLocation } = useSettings();
    const [showLocationModal, setShowLocationModal] = useState(false);

    const allInterests = ["Parks", "Events", "Movies", "Libraries", "Pools", "Museums", "Sports"];

    const toggleInterest = (interest: string) => {
        const updated = settings.interests.includes(interest)
            ? settings.interests.filter((i) => i !== interest)
            : [...settings.interests, interest];
        update({ interests: updated });
    };

    const updateNumKids = (n: number) => {
        const ages =
            n > settings.kidAges.length
                ? [...settings.kidAges, ...Array(n - settings.kidAges.length).fill(4)]
                : settings.kidAges.slice(0, n);
        update({ numKids: n, kidAges: ages });
    };

    const updateKidAge = (index: number, age: number) => {
        const updated = [...settings.kidAges];
        updated[index] = age;
        update({ kidAges: updated });
    };

    return (
        <div className="flex flex-col min-h-screen w-full pb-16" style={{ background: "var(--bg)" }}>

            {/* Header */}
            <div className="w-full px-4 pt-4 pb-3 sticky top-0 z-10"
                style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
                <span className="text-xl" style={{ fontFamily: "var(--font-serif)", color: "var(--purple-dark)" }}>
                    Settings
                </span>
            </div>

            <div className="w-full px-4 py-4 flex flex-col gap-6">

                {/* Location */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <MapPin size={15} style={{ color: "var(--purple-mid)" }} />
                        <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>Location</span>
                    </div>
                    <div className="flex flex-col gap-2">

                        <button
                            onClick={() => setShowLocationModal(true)}
                            className="w-full flex items-center justify-between px-4 py-3 rounded-xl"
                            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
                        >
                            <span className="text-sm" style={{ color: "var(--text-muted)" }}>Current Location</span>
                            <div className="flex items-center gap-2">
                                <span className="text-sm" style={{ color: "var(--purple-mid)" }}>{settings.location.label}</span>
                                <ChevronRight size={14} style={{ color: "var(--text-hint)" }} />
                            </div>
                        </button>

                        <div className="w-full flex items-center justify-between px-4 py-3 rounded-xl"
                            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                            <span className="text-sm" style={{ color: "var(--text-muted)" }}>Use GPS Location</span>
                            <button
                                onClick={() => {
                                    const newVal = !settings.useGPS;
                                    console.log("newVal:", newVal);
                                    update({ useGPS: newVal });
                                    if (newVal) detectLocation();
                                }}
                                className="w-11 h-6 rounded-full transition-colors relative"
                                style={{ background: settings.useGPS ? "var(--purple)" : "var(--surface-2)" }}
                            >
                                <div className="w-5 h-5 rounded-full absolute top-0.5 transition-all"
                                    style={{ background: "#fff", left: settings.useGPS ? "22px" : "2px" }} />
                            </button>
                        </div>

                        <div className="w-full flex flex-col gap-2 px-4 py-3 rounded-xl"
                            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                            <div className="flex justify-between">
                                <span className="text-sm" style={{ color: "var(--text-muted)" }}>Search Radius</span>
                                <span className="text-sm" style={{ color: "var(--purple-mid)" }}>{settings.radius} mi</span>
                            </div>
                            <input
                                type="range"
                                min={1}
                                max={50}
                                value={settings.radius}
                                onChange={(e) => update({ radius: Number(e.target.value) })}
                                className="w-full accent-purple-500"
                            />
                        </div>

                    </div>
                </div>

                {/* Family Profile */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <Users size={15} style={{ color: "var(--purple-mid)" }} />
                        <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>Family Profile</span>
                    </div>
                    <div className="flex flex-col gap-2">

                        <div className="w-full flex items-center justify-between px-4 py-3 rounded-xl"
                            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                            <span className="text-sm" style={{ color: "var(--text-muted)" }}>Number of Kids</span>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => updateNumKids(Math.max(1, settings.numKids - 1))}
                                    className="w-7 h-7 rounded-full flex items-center justify-center text-sm"
                                    style={{ background: "var(--purple-light)", color: "var(--purple-mid)" }}
                                >−</button>
                                <span className="text-sm w-4 text-center" style={{ color: "var(--text)" }}>{settings.numKids}</span>
                                <button
                                    onClick={() => updateNumKids(Math.min(8, settings.numKids + 1))}
                                    className="w-7 h-7 rounded-full flex items-center justify-center text-sm"
                                    style={{ background: "var(--purple-light)", color: "var(--purple-mid)" }}
                                >+</button>
                            </div>
                        </div>

                        {settings.kidAges.map((age, index) => (
                            <div key={index} className="w-full flex items-center justify-between px-4 py-3 rounded-xl"
                                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                                <span className="text-sm" style={{ color: "var(--text-muted)" }}>Kid {index + 1} Age</span>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => updateKidAge(index, Math.max(0, age - 1))}
                                        className="w-7 h-7 rounded-full flex items-center justify-center text-sm"
                                        style={{ background: "var(--purple-light)", color: "var(--purple-mid)" }}
                                    >−</button>
                                    <span className="text-sm w-4 text-center" style={{ color: "var(--text)" }}>{age}</span>
                                    <button
                                        onClick={() => updateKidAge(index, Math.min(17, age + 1))}
                                        className="w-7 h-7 rounded-full flex items-center justify-center text-sm"
                                        style={{ background: "var(--purple-light)", color: "var(--purple-mid)" }}
                                    >+</button>
                                </div>
                            </div>
                        ))}

                        <div className="w-full px-4 py-3 rounded-xl"
                            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                            <span className="text-sm mb-3 block" style={{ color: "var(--text-muted)" }}>Interests</span>
                            <div className="flex flex-wrap gap-2">
                                {allInterests.map((interest) => (
                                    <button
                                        key={interest}
                                        onClick={() => toggleInterest(interest)}
                                        className="px-3 py-1.5 rounded-full text-xs"
                                        style={{
                                            background: settings.interests.includes(interest) ? "var(--purple-light)" : "var(--bg)",
                                            color: settings.interests.includes(interest) ? "var(--purple-dark)" : "var(--text-muted)",
                                            border: settings.interests.includes(interest) ? "1px solid var(--purple)" : "1px solid var(--border)",
                                        }}
                                    >
                                        {interest}
                                    </button>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>

                {/* Appearance */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <Palette size={15} style={{ color: "var(--purple-mid)" }} />
                        <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>Appearance</span>
                    </div>
                    <div className="w-full flex items-center justify-between px-4 py-3 rounded-xl"
                        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                        <span className="text-sm" style={{ color: "var(--text-muted)" }}>Dark Mode</span>
                        <button
                            onClick={() => update({ darkMode: !settings.darkMode })}
                            className="w-11 h-6 rounded-full transition-colors relative"
                            style={{ background: settings.darkMode ? "var(--purple)" : "var(--surface-2)" }}
                        >
                            <div className="w-5 h-5 rounded-full absolute top-0.5 transition-all"
                                style={{ background: "#fff", left: settings.darkMode ? "22px" : "2px" }} />
                        </button>
                    </div>
                </div>

                {/* Content Preferences */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <Filter size={15} style={{ color: "var(--purple-mid)" }} />
                        <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>Content Preferences</span>
                    </div>
                    <div className="flex flex-col gap-2">

                        <div className="w-full flex items-center justify-between px-4 py-3 rounded-xl"
                            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                            <span className="text-sm" style={{ color: "var(--text-muted)" }}>Free Events Only</span>
                            <button
                                onClick={() => update({ freeOnly: !settings.freeOnly })}
                                className="w-11 h-6 rounded-full transition-colors relative"
                                style={{ background: settings.freeOnly ? "var(--purple)" : "var(--surface-2)" }}
                            >
                                <div className="w-5 h-5 rounded-full absolute top-0.5 transition-all"
                                    style={{ background: "#fff", left: settings.freeOnly ? "22px" : "2px" }} />
                            </button>
                        </div>

                        <div className="w-full flex items-center justify-between px-4 py-3 rounded-xl"
                            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                            <span className="text-sm" style={{ color: "var(--text-muted)" }}>Indoor Only</span>
                            <button
                                onClick={() => update({ indoorOnly: !settings.indoorOnly })}
                                className="w-11 h-6 rounded-full transition-colors relative"
                                style={{ background: settings.indoorOnly ? "var(--purple)" : "var(--surface-2)" }}
                            >
                                <div className="w-5 h-5 rounded-full absolute top-0.5 transition-all"
                                    style={{ background: "#fff", left: settings.indoorOnly ? "22px" : "2px" }} />
                            </button>
                        </div>

                        <div className="w-full flex flex-col gap-2 px-4 py-3 rounded-xl"
                            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                            <div className="flex justify-between">
                                <span className="text-sm" style={{ color: "var(--text-muted)" }}>Max Ticket Price</span>
                                <span className="text-sm" style={{ color: "var(--purple-mid)" }}>
                                    {settings.freeOnly ? "Free only" : `$${settings.maxPrice}`}
                                </span>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={200}
                                value={settings.maxPrice}
                                disabled={settings.freeOnly}
                                onChange={(e) => update({ maxPrice: Number(e.target.value) })}
                                className="w-full accent-purple-500"
                                style={{ opacity: settings.freeOnly ? 0.4 : 1 }}
                            />
                        </div>

                    </div>
                </div>

            </div>

            {showLocationModal && (
                <LocationModal
                    current={settings.location.label}
                    onSelect={(loc) => {
                        update({ location: loc });
                        setShowLocationModal(false);
                    }}
                    onClose={() => setShowLocationModal(false)}
                />
            )}

            <BottomNav active="Settings" />
        </div>
    );
}