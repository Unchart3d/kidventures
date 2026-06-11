"use client";

import { useEffect } from "react";

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    useEffect(() => {
        const applyTheme = () => {
            const stored = localStorage.getItem("kidventure-settings");
            if (stored) {
                const settings = JSON.parse(stored);
                if (settings.darkMode) {
                    document.documentElement.classList.remove("light");
                } else {
                    document.documentElement.classList.add("light");
                }
            }
        };

        applyTheme();

        window.addEventListener("storage", applyTheme);
        window.addEventListener("kidventure-settings-changed", applyTheme);
        return () => {
            window.removeEventListener("storage", applyTheme);
            window.removeEventListener("kidventure-settings-changed", applyTheme);
        };
    }, []);

    return <>{children}</>;
}