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
        lead: "One AI agent works on one thing at a time. A crowd of them overloads the machine and breaks each other's merges. This is the system that lets many agents build in parallel, and the stages it went through to get there.",
        summary: "Many agents merging in parallel, with the checks in the structure.",
    },
    {
        route: "/security",
        label: "Security and platform",
        eyebrow: "Security and platform",
        heading: "Security: running autonomous agents safely",
        lead: "Agents run commands for hours with nobody watching. Keeping that safe is the architecture's job: a broker hands out one-hour tokens per operation, a message can never grant authority, and every change that crosses a trust boundary is reviewed.",
        summary: "Safe autonomous agents by architecture: a credential broker, tiers of trust and a reviewed boundary.",
    },
    {
        route: "/markets",
        label: "Markets",
        eyebrow: "Data engineering",
        heading: "Markets: from a SQL warehouse to a typed data lake",
        lead: "Is that zero a measured zero, a known \"none\", or data that never arrived? In a SQL warehouse only each query's own logic knows. I moved ten years of market data into a typed Rust data lake where the answer is part of every value, checked by the compiler, and every build can be rebuilt byte for byte.",
        summary: "Missing data is a type, every value knows when it became known, and a rebuild from scratch matches 570 million rows with 0 differences.",
    },
    {
        route: "/rustvale",
        label: "Rustvale",
        eyebrow: "Game development in Rust",
        heading: "Rustvale: a multiplayer co-op voxel game",
        lead: "A co-op game where every player's machine runs the same simulation with no server, so a single bit of disagreement between machines is a bug. The design rules out the usual causes, and the tests check for the rest.",
        summary: "Only inputs cross the network; every machine computes bit-identical results, with 0 desyncs over 7,355 save-and-reloads.",
    },
    {
        route: "/vehicle",
        label: "Car diagnostics",
        eyebrow: "Mobile, embedded and hardware",
        heading: "A diagnostics app for your own car",
        lead: "A car's engine computer knows far more than its warning light shows. This tablet app reads it live as you drive and keeps every reading, and nothing it sends the car can be anything but a read request.",
        summary: "A tablet app that reads a car's diagnostics live, keeps every byte, and can only ever read.",
    },
    {
        route: "/platform",
        label: "Power Platform",
        eyebrow: "Enterprise platform, experimental",
        heading: "An experimental platform on Microsoft Power Platform",
        lead: "How far can Microsoft's business platform be pushed? Custom screens, Teams and a phone app on top of its data, a gated way to change it that trusts no success it has not proven, and AI experiments on its support cases.",
        summary: "Building on Power Platform, where a call that reports success is not trusted until it is proven.",
    },
    {
        route: "/crawler",
        label: "Web crawler",
        eyebrow: "Applied AI",
        heading: "A web crawler with a fast model in the loop",
        lead: "Crawlers usually break on each site's quirks. This one lets a fast AI model judge what a page is showing, leaves the extraction to deterministic code, and stops at a bot check instead of trying to defeat it.",
        summary: "A fast model judges each page; deterministic code extracts the facts.",
    },
] as const satisfies readonly Section[];

export const tabs = [overview, ...sections] as const;

export function sectionAt(route: Section["route"]): Section {
    const found = sections.find((s) => s.route === route);
    if (found === undefined) throw new Error(`no section for ${route}`);
    return found;
}
