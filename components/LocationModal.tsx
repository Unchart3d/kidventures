type Location = {
    label: string;
    lat: number;
    lon: number;
};

const locations: Location[] = [
    { label: "Waukee, IA", lat: 41.6105, lon: -93.9893 },
    { label: "Des Moines, IA", lat: 41.5868, lon: -93.6250 },
    { label: "Ankeny, IA", lat: 41.7317, lon: -93.6001 },
    { label: "West Des Moines, IA", lat: 41.5772, lon: -93.7114 },
    { label: "Urbandale, IA", lat: 41.6266, lon: -93.7122 },
];

type LocationModalProps = {
    current: string;
    onSelect: (location: Location) => void;
    onClose: () => void;
};

export default function LocationModal({ current, onSelect, onClose }: LocationModalProps) {
    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-40"
                style={{ background: "rgba(0,0,0,0.5)" }}
                onClick={onClose}
            />

            {/* Modal */}
            <div
                className="fixed top-20 left-4 right-4 z-50 rounded-2xl p-4"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
                <div className="text-sm font-medium mb-3" style={{ color: "var(--text)" }}>
                    Select Location
                </div>
                <div className="flex flex-col gap-2">
                    {locations.map((loc) => (
                        <button
                            key={loc.label}
                            onClick={() => onSelect(loc)}
                            className="w-full text-left px-3 py-2.5 rounded-xl text-sm"
                            style={{
                                background: current === loc.label ? "var(--purple-light)" : "var(--bg)",
                                color: current === loc.label ? "var(--purple-dark)" : "var(--text)",
                                border: current === loc.label ? "1px solid var(--purple)" : "1px solid var(--border)",
                            }}
                        >
                            {loc.label}
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
}