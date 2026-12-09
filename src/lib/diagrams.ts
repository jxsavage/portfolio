// Written by `deno task diagrams` from diagrams/specs.ts and the exported PNGs; edit those, not this.
export const diagrams = {
    "overview": { alt: "The owner briefs a coordinating agent, which runs lane agents in parallel. Their work reaches each system only through a merge door, on a platform of two machines, a build pool, a jobs ledger and a credential broker.", width: 1438, height: 369 },
    "pipeline": { alt: "The coordinator launches lanes; each lane runs its fast tests; the merge door merges green lanes into next; heavy tests and attack rounds run on next; green work is promoted to main.", width: 1093, height: 251 },
    "machines": { alt: "The workstation runs the agents, the build pool, engine builds, the heartbeat and the jobs ledger. It sends heavy suites, mutation testing and timed runs to the build server over SSH; the server installs the exact toolchain a commit pins and returns a verdict, or hands the run back.", width: 1457, height: 439 },
    "broker": { alt: "An agent with no secrets asks the broker over pinned TLS. The broker holds the GitHub App key, mints a one-hour scoped token and returns it; the agent uses it against GitHub. Locked operations open only after the owner's hardware-key unlock, for a capped window.", width: 977, height: 453 },
    "lake": { alt: "Bronze holds files as landed; silver holds each source's readings by era and dated facts; gold holds what the books read; research holds features under study. Mechanical checks hold no look-ahead, same inputs to same bytes, and agreement with published factors.", width: 1197, height: 362 },
    "lockstep": { alt: "Each peer feeds the same inputs into its own simulation, which uses fixed-point math only, and compares state hashes to catch a desync. Core crates decide everything as plain data; the Bevy client shell only reads devices and applies results.", width: 1520, height: 279 },
    "vehicle": { alt: "The car's OBD-II port feeds an OBDLink adapter and a listen-only CAN board. The tablet daemon sends only requests its closed type can express, stores every exchange in SQLite and serves the Kotlin app over a Unix socket.", width: 395, height: 818 },
    "crawler": { alt: "The browser opens a page; a fast model judges whether it is ready, loading, empty or unexpected; code extracts facts only from a ready page. A route memory replays known paths without the model, and when that code stops matching, the model takes the page back.", width: 1270, height: 268 },
} as const;

export type DiagramName = keyof typeof diagrams;
