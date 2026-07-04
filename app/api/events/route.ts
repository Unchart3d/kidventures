import { NextRequest, NextResponse } from "next/server";

type EventItem = {
    id: number;
    tag: string;
    title: string;
    location: string;
    dateKey: string;
    dateLabel: string;
    price: string;
    color: "purple" | "teal" | "amber" | "coral";
    category: string;
    free: boolean;
    indoor: boolean;
    priceValue: number;
    description: string;
    details: string;
    lat: number;
    lon: number;
};

const events: EventItem[] = [
    {
        id: 1,
        tag: "MUSIC",
        title: "Kids Summer Jam",
        location: "Waukee Park",
        dateKey: "Today",
        dateLabel: "Today · 2PM",
        price: "Free",
        color: "purple",
        category: "Events",
        free: true,
        indoor: false,
        priceValue: 0,
        description: "A lively outdoor concert with kid-friendly tunes and family games.",
        details: "Bring blankets, arrive early for the best lawn seating, and enjoy music from 2:00 PM onward.",
        lat: 41.6115,
        lon: -93.988,
    },
    {
        id: 2,
        tag: "ART",
        title: "Family Art Day",
        location: "Arts Center",
        dateKey: "This Weekend",
        dateLabel: "Sat · 10AM",
        price: "$5",
        color: "teal",
        category: "Events",
        free: false,
        indoor: true,
        priceValue: 5,
        description: "A hands-on art workshop where little ones can paint, sculpt, and create.",
        details: "Perfect for ages 3 and up. Materials are included and indoor seating is available.",
        lat: 41.5908,
        lon: -93.6208,
    },
    {
        id: 3,
        tag: "THEATRE",
        title: "Storytime Show",
        location: "Library",
        dateKey: "Today",
        dateLabel: "Today · 4PM",
        price: "Free",
        color: "coral",
        category: "Events",
        free: true,
        indoor: true,
        priceValue: 0,
        description: "A cozy storytime performance with sing-alongs and puppets.",
        details: "The event takes place indoors and is a great option for younger kids who love books.",
        lat: 41.6108,
        lon: -93.9899,
    },
    {
        id: 4,
        tag: "POOL",
        title: "Splash & Play",
        location: "Community Pool",
        dateKey: "Tomorrow",
        dateLabel: "Tomorrow · 11AM",
        price: "Free",
        color: "amber",
        category: "Pools",
        free: true,
        indoor: false,
        priceValue: 0,
        description: "Cool off with water play, splash stations, and shallow-water fun.",
        details: "Swim gear and towels are recommended, and the pool stays open for afternoon play.",
        lat: 41.6012,
        lon: -93.9876,
    },
    {
        id: 5,
        tag: "MOVIE",
        title: "Outdoor Movie Night",
        location: "Main Street Lawn",
        dateKey: "This Weekend",
        dateLabel: "Sat · 7:30PM",
        price: "Free",
        color: "purple",
        category: "Movies",
        free: true,
        indoor: false,
        priceValue: 0,
        description: "An evening movie under the stars with family favorites and popcorn.",
        details: "Bring a blanket and settle in for a relaxed outdoor movie night with the whole family.",
        lat: 41.5894,
        lon: -93.6196,
    },
    {
        id: 6,
        tag: "PLAY",
        title: "Tiny Tots Playground Club",
        location: "Riverview Park",
        dateKey: "This Week",
        dateLabel: "Thu · 9AM",
        price: "Free",
        color: "teal",
        category: "Parks",
        free: true,
        indoor: false,
        priceValue: 0,
        description: "A playful morning meetup featuring climbing, running, and social play.",
        details: "Ideal for energetic kids who want to explore the park with other families.",
        lat: 41.626,
        lon: -93.918,
    },
    {
        id: 7,
        tag: "SCIENCE",
        title: "Little Lab Explorer",
        location: "Discovery Center",
        dateKey: "Tomorrow",
        dateLabel: "Tomorrow · 1PM",
        price: "$8",
        color: "purple",
        category: "Events",
        free: false,
        indoor: true,
        priceValue: 8,
        description: "A hands-on science session with simple experiments for curious kids.",
        details: "Great for ages 4 and up, with guided activities and take-home surprises.",
        lat: 41.6024,
        lon: -93.6205,
    },
    {
        id: 8,
        tag: "MUSIC",
        title: "Baby Beats & Bubbles",
        location: "Community Hall",
        dateKey: "This Weekend",
        dateLabel: "Sat · 11AM",
        price: "Free",
        color: "coral",
        category: "Events",
        free: true,
        indoor: true,
        priceValue: 0,
        description: "A gentle music morning with bubbles, rhythm games, and movement.",
        details: "Perfect for toddlers and preschoolers who love to sing and wiggle.",
        lat: 41.5834,
        lon: -93.744,
    },
    {
        id: 9,
        tag: "NATURE",
        title: "Butterfly Garden Walk",
        location: "Botanic Garden",
        dateKey: "This Week",
        dateLabel: "Fri · 3PM",
        price: "$4",
        color: "amber",
        category: "Parks",
        free: false,
        indoor: false,
        priceValue: 4,
        description: "A guided walk to spot butterflies and learn about local pollinators.",
        details: "Bring a stroller or wagon and enjoy a calm outdoor afternoon together.",
        lat: 41.588,
        lon: -93.642,
    },
];

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") ?? "Today";
    const category = searchParams.get("category") ?? "All";
    const freeOnly = searchParams.get("freeOnly") === "true";
    const indoorOnly = searchParams.get("indoorOnly") === "true";
    const maxPrice = Number(searchParams.get("maxPrice") ?? 0);
    const limitParam = searchParams.get("limit") ?? "9";

    const filtered = events.filter((event) => {
        const matchesDate = event.dateKey === date;
        const matchesCategory = category === "All" || event.category === category;
        const matchesFree = !freeOnly || event.free;
        const matchesIndoor = !indoorOnly || event.indoor;
        const matchesBudget = event.priceValue <= maxPrice || (maxPrice === 0 && event.free);

        return matchesDate && matchesCategory && matchesFree && matchesIndoor && matchesBudget;
    });

    const limit = limitParam === "all" ? null : Number(limitParam);
    const results = limit == null ? filtered : filtered.slice(0, limit);

    return NextResponse.json({ events: results });
}
