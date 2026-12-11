export type Section = {
    readonly route: "/agents" | "/security" | "/markets" | "/rustvale" | "/vehicle" | "/crawler" | "/platform";
    readonly label: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly lead: string;
    readonly summary: string;
};

export const overview = {
    route: "/",
    label: "Overview",
    heading: "Systems built with a team of AI agents",
} as const;

export const sections = [
    {
        route: "/agents",
        label: "How it's built",
        eyebrow: "How it's built",
        heading: "Running AI agents like an engineering team",
        lead: "One AI agent works on one thing at a time, and a crowd of them overloads the machine and breaks each other's merges. I built a system that lets many agents build in parallel, and this is how it got there.",
        summary: "Many agents merging in parallel, with the checks built into the structure.",
    },
    {
        route: "/security",
        label: "Security and platform",
        eyebrow: "Security and platform",
        heading: "Security: running autonomous agents safely",
        lead: "Agents run commands for hours with nobody watching, so I made safety the architecture's job. A broker hands out one-hour tokens per operation, a message can never grant authority, and every change that crosses a trust boundary gets reviewed.",
        summary: "Safe autonomous agents by design, with a credential broker, tiers of trust and a reviewed boundary.",
    },
    {
        route: "/markets",
        label: "Markets",
        eyebrow: "Data engineering",
        heading: "Markets: from a SQL warehouse to a typed data lake",
        lead: "In a SQL warehouse, a zero can be a measured zero, a known \"none\", or data that never arrived, and only each query's own logic knows which. I moved ten years of market data into a typed Rust data lake where every value carries that answer, the compiler checks it, and every build can be rebuilt byte for byte.",
        summary: "Missing data is a type, every value knows when it became known, and a rebuild from scratch matches 570 million rows with zero differences.",
    },
    {
        route: "/rustvale",
        label: "Rustvale",
        eyebrow: "Game development in Rust",
        heading: "Rustvale: a multiplayer co-op voxel game",
        lead: "A co-op game where every player's machine runs the same simulation with no server, so a single bit of disagreement between machines is a bug. The design rules out the usual causes, and the tests catch the rest.",
        summary: "Only inputs cross the network, and every machine computes bit-identical results.",
    },
    {
        route: "/vehicle",
        label: "Car diagnostics",
        eyebrow: "Mobile, embedded and hardware",
        heading: "A diagnostics app for your own car",
        lead: "A car's engine computer knows far more than its warning light shows. This tablet app reads it live as you drive and keeps every reading, and everything it sends the car is a read request.",
        summary: "A tablet app that reads a car's diagnostics live, keeps every byte, and can only ever read.",
    },
    {
        route: "/platform",
        label: "Power Platform",
        eyebrow: "Enterprise platform, experimental",
        heading: "An experimental platform on Microsoft Power Platform",
        lead: "An experiment in how far Microsoft's business platform can be pushed, with custom screens, Teams and a phone app on top of its data, a gated way to change it that trusts only a success it has proven, and AI experiments on its support cases.",
        summary: "Building on Power Platform, where a call that reports success is trusted only once it's proven.",
    },
    {
        route: "/crawler",
        label: "Web crawler",
        eyebrow: "Applied AI",
        heading: "A web crawler with a fast model in the loop",
        lead: "Crawlers usually break on each site's quirks. This one lets a fast AI model judge what a page is showing and leaves the extraction to deterministic code.",
        summary: "A fast model judges each page, and deterministic code extracts the facts.",
    },
] as const satisfies readonly Section[];

export const tabs = [overview, ...sections] as const;

export function sectionAt(route: Section["route"]): Section {
    const found = sections.find((s) => s.route === route);
    if (found === undefined) throw new Error(`no section for ${route}`);
    return found;
}
