type DatePillsProps = {
    active: string;
    onChange: (date: string) => void;
};

const dates = ["Today", "Tomorrow", "This Week", "This Weekend", "Next Week"];

export default function DatePills({ active, onChange }: DatePillsProps) {
    return (
        <div className="flex justify-between w-full px-3 pb-0.5">
            {dates.map((date) => (
                <button
                    key={date}
                    onClick={() => onChange(date)}
                    className="flex-1 mx-1 py-1.5 md:py-2.5 rounded-full text-[11px] md:text-xs cursor-pointer text-center"
                    style={{
                        background: active === date ? "var(--purple)" : "var(--surface)",
                        color: active === date ? "#fff" : "var(--text-muted)",
                        border: "1px solid var(--border)",
                    }}
                >
                    {date}
                </button>
            ))}
        </div>
    );
}