<script lang="ts">
    import { resolve } from "$app/paths";
    import { overview, sections, type Section } from "$lib/sections.ts";
    import Diagram from "$lib/Diagram.svelte";

    const guarantees: Record<Section["route"], string> = {
        "/agents":
            "Every change goes through one merge gate that checks it is merging the commit that was tested. In 27 days the game merged over 1,060 pull requests, and fewer than 1 in 200 had to be reverted.",
        "/security":
            "Agents get a short-lived credential for each operation from a broker, and no message an agent receives can give it more authority.",
        "/markets":
            "Missing data is its own type, checked as it comes in. A rebuild from scratch matched the old build across 570 million rows with zero differences.",
        "/rustvale":
            "Only inputs cross the network, and every player's simulation has to match bit for bit. Bots played 3.78 million ticks without a single mismatch.",
        "/vehicle":
            "Everything it sends the car is a read request, and that rule is held in the hardware, the compiler and code review.",
        "/platform":
            "Some admin calls report success without taking effect, so every tool tracks whether its success has been proven downstream.",
        "/crawler":
            "A model judges what a page is showing and deterministic code extracts the facts, so a misjudged page can't put a wrong value into the data.",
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
        Across all of these systems, I put correctness in the structure. A type, a check or a gate refuses the wrong
        state, so nothing depends on someone remembering to be careful.
    </p>
    <p class="max-w-prose text-muted">
        I've been building with AI for years, from code completion in Copilot to the integrations I build at work,
        and these systems are where that led. AI coding agents working in parallel wrote the code. I designed the
        systems and set the rules and the gates the agents work inside.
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
