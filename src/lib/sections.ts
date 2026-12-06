export type Section = {
    readonly route: "/agents" | "/security" | "/markets" | "/rustvale";
    readonly label: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly lead: string;
    readonly summary: string;
};

export const overview = {
    route: "/",
    label: "Overview",
    heading: "Three Systems, Many Agents",
} as const;

export const sections = [
    {
        route: "/agents",
        label: "How it's built",
        eyebrow: "How it's built",
        heading: "Running AI agents like an engineering team",
        lead: "One coordinating agent plans the work and splits it into lanes. Each lane is a separate agent working in its own copy of the repo. A lane's work merges only through a door script, which checks that lane's test results first.",
        summary: "One coordinating agent plans the work and splits it into lanes.",
    },
    {
        route: "/security",
        label: "Security and platform",
        eyebrow: "Security and platform",
        heading: "Short-lived access, held by a broker",
        lead: "Agents run commands, so the platform assumes any of them can make a mistake. Credentials are moving out of the dev containers and into a separate broker. Today the broker handles GitHub access, and the rest of the credentials are moving behind it in stages.",
        summary: "Agents run commands, so the platform assumes any of them can make a mistake.",
    },
    {
        route: "/markets",
        label: "Markets",
        eyebrow: "Data engineering",
        heading: "Markets: a reproducible data lake in Rust",
        lead: "A typed Rust data lake that replaces a dbt warehouse one table at a time. It runs in stages, from files as they landed through cleaned and modelled tables to research. It is judged against the source files, never against the SQL it replaces.",
        summary: "A typed Rust data lake that replaces a dbt warehouse one table at a time.",
    },
    {
        route: "/rustvale",
        label: "Rustvale",
        eyebrow: "Systems and performance",
        heading: "Rustvale: a deterministic multiplayer voxel game",
        lead: "A co-op farming and automation game in Rust and Bevy. Multiplayer is deterministic lockstep with Linux and Windows cross-play: only player inputs cross the network, and every machine computes the same world.",
        summary: "A co-op farming and automation game in Rust and Bevy.",
    },
] as const satisfies readonly Section[];

export const tabs = [overview, ...sections] as const;

export function sectionAt(route: Section["route"]): Section {
    const found = sections.find((s) => s.route === route);
    if (found === undefined) throw new Error(`no section for ${route}`);
    return found;
}
