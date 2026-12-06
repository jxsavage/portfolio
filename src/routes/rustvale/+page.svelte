<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import { rustvaleScreenshots } from "$lib/screenshots.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import Screenshots from "$lib/Screenshots.svelte";
    import Points from "$lib/Points.svelte";
    import Point from "$lib/Point.svelte";
    import DataTable from "$lib/DataTable.svelte";
    import Note from "$lib/Note.svelte";
</script>

<SectionHead section={sectionAt("/rustvale")} />

<Screenshots shots={rustvaleScreenshots} />

<Points>
    <Point title="No floats in the simulation">
        Floating-point math can differ between machines, so the simulation uses none. Three attack rounds showed a
        source-level check could not catch every case. The check now scans the compiled machine code.
    </Point>
    <Point title="A thin shell over plain logic">
        Every decision lives in crates that don't depend on Bevy, so they test without a window. A fence test walks the
        dependency graph and fails if a core crate ever pulls in the engine.
    </Point>
    <Point title="Bots that try to break it">
        Bots play at random through hundreds of runs. On every tick they check the game's rules and compare against a
        second copy of the simulation. At random ticks they save, reload, and check that nothing drifted.
    </Point>
    <Point title="A world that heals">
        Outside player claims, the world is the seed plus a timed list of changes. Changes heal once enough game time
        has passed with nobody nearby. That keeps saves tiny and lets far land be dropped and rebuilt exactly.
    </Point>
</Points>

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
        </tbody>
    </DataTable>
    <Note>
        Scale: 21 crates, about 351,000 lines of Rust, and over 2,300 tests, about 1,000 of them in the simulation.
        Every result above is from the pull request that made the change.
    </Note>
</div>
