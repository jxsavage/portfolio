<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import { rustvaleScreenshots } from "$lib/screenshots.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import SubHead from "$lib/SubHead.svelte";
    import Diagram from "$lib/Diagram.svelte";
    import Screenshots from "$lib/Screenshots.svelte";
    import Points from "$lib/Points.svelte";
    import Point from "$lib/Point.svelte";
    import DataTable from "$lib/DataTable.svelte";
    import Note from "$lib/Note.svelte";
</script>

<SectionHead section={sectionAt("/rustvale")} />

<Screenshots shots={rustvaleScreenshots.slice(0, 1)} />

<section aria-labelledby="lockstep" class="flex flex-col gap-5">
    <SubHead
        id="lockstep"
        eyebrow="Multiplayer"
        heading="Every machine computes the same world"
        lead="In deterministic lockstep, peers exchange only their players' inputs, and each runs the whole simulation itself. That keeps network traffic tiny and makes cheating by editing state pointless, but it means the simulation must give bit-identical results on every machine, every tick, forever."
    />
    <Diagram name="lockstep" />
    <Points>
        <Point title="No floats in the simulation">
            Floating-point math can differ between CPUs and compilers, so simulation state is fixed point throughout.
            Three attack rounds showed a source-level check could not catch every case, so the check now scans the
            compiled machine code of the simulation crates for any float instruction.
        </Point>
        <Point title="Rules that keep it deterministic">
            No unordered iteration in the simulation, random number generators the simulation owns and seeds, and a
            fixed tick. The lints refuse iteration over hash maps outright, along with unchecked arithmetic and
            indexing.
        </Point>
        <Point title="Decide, then apply">
            Each system decides from last tick's state and then applies its decisions by ID. Its decide step can
            later be split across threads without changing a single result.
        </Point>
        <Point title="Traces that catch a desync">
            Pinned traces hold the simulation's hash and world generation's chunk digests. A change that means to
            alter the rules replaces a trace in its own commit, from the test's own output; any other change to a
            trace is a desync, and fails.
        </Point>
    </Points>
</section>

<section aria-labelledby="shape" class="flex flex-col gap-5">
    <SubHead
        id="shape"
        eyebrow="Architecture"
        heading="A thin shell over plain logic"
        lead="Bevy is the engine, and it is kept at arm's length. Everything that decides something lives in crates with no Bevy in their dependency tree."
    />
    <Points>
        <Point title="Decisions are plain functions">
            A function that decides what to show, or how input maps to an action, takes plain data and returns plain
            data, and its test needs no window, renderer or ECS. The client reads devices, calls those crates, and
            applies the result to entities, meshes and sound.
        </Point>
        <Point title="A fence that holds it">
            A fence test walks the dependency graph and fails if a core crate ever pulls in the engine. Of 36 crates,
            only the two client shells link Bevy.
        </Point>
        <Point title="UI updates on change, in parts">
            Each part of the HUD is built as a plain view model. The client keeps the last one it applied and touches
            the engine only when the new one differs, so the diffing is tested without a window.
        </Point>
        <Point title="Tuning without a restart">
            Every timing, speed and capacity is a tunable in a data file, hot-reloaded while playing and sent to
            peers the same way. Dev commands ship in every build, off until enabled, and only the simulation decides
            whether one applies, so a peer cannot send them.
        </Point>
    </Points>
</section>

<Screenshots shots={rustvaleScreenshots.slice(1, 3)} />

<section aria-labelledby="world" class="flex flex-col gap-5">
    <SubHead
        id="world"
        eyebrow="The world"
        heading="Voxels you can dig, generated from a revealed seed"
        lead="The world is half-size voxels, generated chunk by chunk. The host keeps the world seed secret and reveals each chunk's seed as it is needed."
    />
    <Points>
        <Point title="Generation">
            Biomes, rivers that cut real channels, layered rock with cliffs and caves, and ore. Generation keeps
            the simulation's no-float rules, so every peer generates the same chunk, and a census tool measures
            generated worlds against the targets generation is tuned to.
        </Point>
        <Point title="A world that heals">
            Outside player claims, the world is the seed plus a timed list of changes. Changes heal once enough game
            time has passed with nobody nearby. That keeps saves tiny and lets far land be dropped and rebuilt
            exactly.
        </Point>
        <Point title="Meshing and far land">
            Chunk meshes are cached, so a warm start builds its first frame in about a second, and the far landscape
            is drawn at lower detail beyond the loaded area. Mesh output is pinned by hash, so a rendering change
            that was not meant to move a byte is caught.
        </Point>
        <Point title="Bots that try to break it">
            Bots play at random through hundreds of runs. On every tick they check the game's rules and compare
            against a second copy of the simulation. At random ticks they save, reload, and check that nothing
            drifted.
        </Point>
    </Points>
</section>

<Screenshots shots={rustvaleScreenshots.slice(3)} />

<div class="flex flex-col gap-5">
    <DataTable label="Measured changes, before and after">
        <thead><tr><th>Change</th><th>Before</th><th>After</th></tr></thead>
        <tbody>
            <tr><td>Save file (seed plus changes)</td><td class="num">2.1 MB</td><td class="num"><strong>13 KB</strong></td></tr>
            <tr>
                <td>Load after a 200-chunk trip (drop far land)</td><td class="num">38.7 s</td><td class="num"
                    ><strong>4.7 s</strong></td
                >
            </tr>
            <tr><td>Memory after that trip</td><td class="num">138 MB</td><td class="num"><strong>75 MB</strong></td></tr>
            <tr>
                <td>Meshes for a first frame, empty cache vs. warm cache (one thread)</td><td class="num">19.9 s</td><td
                    class="num"><strong>1.18 s</strong></td
                >
            </tr>
            <tr>
                <td>Unbuilt chunks reached gliding at 60 tiles/s</td><td class="num">109 of 150</td><td class="num"
                    ><strong>0 of 150</strong></td
                >
            </tr>
            <tr>
                <td>Ground moved next to a dig</td><td class="num">1.29 levels</td><td class="num"
                    ><strong>0.10 levels</strong></td
                >
            </tr>
            <tr>
                <td>Simulation integration tests, after optimizing the hot crates in test builds</td><td class="num"
                    >50+ min</td
                ><td class="num"><strong>5.4 min</strong></td>
            </tr>
        </tbody>
    </DataTable>
    <Note>
        Scale: 36 crates, about 353,000 lines of Rust, and about 2,500 tests. Every result above is from the pull
        request that made the change.
    </Note>
</div>
