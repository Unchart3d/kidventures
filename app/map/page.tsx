"use client";
import dynamic from "next/dynamic";
import BottomNav from "@/components/BottomNav";

const MapView = dynamic(() => import("../../components/MapView"), { ssr: false });

export default function MapPage() {
    return (
        <div style={{ height: "100dvh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <div style={{ height: "calc(100dvh - 64px)", width: "100%" }}>
                <MapView />
            </div>
            <div style={{ height: "64px", flexShrink: 0 }}>
                <BottomNav active="Map" />
            </div>
        </div>
    );
}