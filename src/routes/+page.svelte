<script lang="ts">
    import { resolve } from "$app/paths";
    import { overview, sections, type Section } from "$lib/sections.ts";
    import Diagram from "$lib/Diagram.svelte";

    const guarantees: Record<Section["route"], string> = {
        "/agents":
            "Every change merges through one gate that checks the exact commit that was tested. In 27 days the game merged over 1,060 pull requests, and fewer than 1 in 200 was reverted.",
        "/security":
            "A broker hands agents a short-lived credential for each operation. No message an agent receives can grant it more authority.",
        "/markets":
            "Missing data is a type, checked when it enters. A rebuild from scratch matched the old one on 162 tables and 570 million rows, with 0 differences.",
        "/rustvale":
            "Only inputs cross the network, and every player's simulation must match bit for bit. Bots played 3.78 million ticks with 7,355 save-and-reloads and 0 mismatches.",
        "/vehicle":
            "Everything sent to the car is a read request, and that rule is held three ways. Below a proven 10 V of battery, nothing is sent.",
        "/platform":
            "Some admin calls report success without taking effect, so each tool records whether its success has been proven downstream. 73 tools are proven.",
        "/crawler":
            "A model judges what a page is showing, and deterministic code extracts the facts, so a misjudged page cannot put a wrong value into the data.",
    };

    const chips = [
        "Rust",
        "C# / .NET",
        "TypeScript · Deno · Svelte",
        "PostgreSQL",
        "Bevy",
        "Docker · Dev Containers",
        "Kotlin · Android",
        "Embedded Rust · ESP32",
        "KiCad",
        "Python",
        "Claude Code",
    ];
</script>

<header class="flex flex-col gap-4">
    <span class="eyebrow">Engineering portfolio · Building with AI agents</span>
    <h1 class="text-hero font-bold tracking-tight">{overview.heading}</h1>
    <p class="max-w-prose text-lg">
        In each of these systems, correctness lives in the structure. A type, a check or a gate refuses the wrong
        state, so nothing depends on someone remembering to be careful.
    </p>
    <p class="max-w-prose text-muted">
        These systems are where years of building with AI have led, from code completion in Copilot to the
        integrations I build at work and the agent system that now builds with me. AI coding agents working in
        parallel wrote them. I set the design, the rules and the gates they work inside.
    </p>
    <p class="max-w-prose text-muted">
        Each page starts with a short summary for anyone, then the technical detail for engineers.
    </p>
    <ul class="mt-1 flex flex-wrap gap-2" aria-label="Languages and tools">
        {#each chips as chip (chip)}
            <li class="rounded-sm bg-panel px-2.5 py-0.5 font-mono text-xs text-muted">{chip}</li>
        {/each}
    </ul>
</header>

<section aria-labelledby="pages" class="flex flex-col gap-4">
    <h2 id="pages" class="text-2xl font-bold">What each system guarantees</h2>
    <ul class="flex flex-col border-t border-rule">
        {#each sections as section (section.route)}
            <li class="border-b border-rule">
                <a
                    href={resolve(`${section.route}/`)}
                    class="group -mx-3 flex flex-col gap-1.5 rounded-sm px-3 py-4 text-ink no-underline transition-colors hover:bg-raised"
                >
                    <span class="eyebrow">{section.eyebrow}</span>
                    <h3 class="text-xl font-bold group-hover:text-accent">{section.heading}</h3>
                    <span class="max-w-prose text-muted">{guarantees[section.route]}</span>
                </a>
            </li>
        {/each}
    </ul>
</section>

<Diagram
    name="overview"
    caption="I set direction and make the calls. A coordinating agent turns them into briefs for agents working in parallel, and no change reaches a system without passing the same merge checks."
/>
