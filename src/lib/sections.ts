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
        heading: "Security: a broker, and the layers around it",
        lead: "Agents run commands for hours unwatched, so they hold nothing worth stealing: a credential broker hands out short-lived tokens. Around it, three tiers of trust, a hardware key for anything critical, and every service on its own isolated segment.",
        summary: "Agents hold no secrets; layers and a hardware key guard everything critical.",
    },
    {
        route: "/markets",
        label: "Markets",
        eyebrow: "Data engineering",
        heading: "Markets: from a SQL warehouse to a typed data lake",
        lead: "In SQL a 0, a NULL and an empty result can each mean something different, and only logic buried in each query tells them apart. A typed Rust data lake puts that meaning in the types, where the compiler enforces it.",
        summary: "Why ten years of market data moved from a SQL warehouse to a typed Rust lake.",
    },
    {
        route: "/rustvale",
        label: "Rustvale",
        eyebrow: "Game development in Rust",
        heading: "Rustvale: a multiplayer co-op voxel game",
        lead: "A multiplayer co-op voxel survival, farming and automation game, in procedurally generated worlds you can dig through.",
        summary: "A multiplayer co-op voxel survival, farming and automation game, in procedurally generated worlds you can dig through.",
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
