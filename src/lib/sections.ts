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
    heading: "Systems Built with Many Agents",
} as const;

export const sections = [
    {
        route: "/agents",
        label: "How it's built",
        eyebrow: "How it's built",
        heading: "Running AI agents like an engineering team",
        lead: "One AI agent works one thing at a time; a crowd of them collides. This is the system that lets many agents build in parallel on two machines without breaking each other's work or the machines.",
        summary: "Many agents in parallel, without the collisions.",
    },
    {
        route: "/security",
        label: "Security and platform",
        eyebrow: "Security and platform",
        heading: "Security: a broker, and the layers around it",
        lead: "Agents run commands for hours unwatched, so they hold nothing worth stealing: a credential broker hands out short-lived tokens. Around it, three tiers of trust, a hardware key for anything critical, and every service on its own isolated segment.",
        summary: "Agents hold no secrets; layers and a hardware key guard everything critical.",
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
        lead: "A car's engine computer knows far more than its warning light shows. This tablet app reads it live as you drive, keeps every reading, and explains what it means.",
        summary: "A tablet app that reads a car's diagnostics live and keeps the history.",
    },
    {
        route: "/platform",
        label: "Power Platform",
        eyebrow: "Enterprise platform, experimental",
        heading: "An experimental platform on Microsoft Power Platform",
        lead: "A campaign to see what is possible on Power Platform, for building and for automation: connecting Dataverse and its CRM modules to Teams, SharePoint and a mobile app, standardizing how changes reach an environment, and running experiments on top.",
        summary: "What it takes to build and automate on Power Platform, tried end to end.",
    },
    {
        route: "/crawler",
        label: "Web crawler",
        eyebrow: "Applied AI",
        heading: "A web crawler with a fast model in the loop",
        lead: "Crawlers break on every site's quirks. This one lets a fast AI model judge what a page is showing and leaves the extraction to deterministic code.",
        summary: "A fast model judges each page; deterministic code extracts the facts.",
    },
] as const satisfies readonly Section[];

export const tabs = [overview, ...sections] as const;

export function sectionAt(route: Section["route"]): Section {
    const found = sections.find((s) => s.route === route);
    if (found === undefined) throw new Error(`no section for ${route}`);
    return found;
}
