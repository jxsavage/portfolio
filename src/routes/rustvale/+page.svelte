<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import { rustvaleScreenshots } from "$lib/screenshots.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import Summary from "$lib/Summary.svelte";
    import KeyFacts from "$lib/KeyFacts.svelte";
    import Technical from "$lib/Technical.svelte";
    import SubHead from "$lib/SubHead.svelte";
    import Diagram from "$lib/Diagram.svelte";
    import Screenshots from "$lib/Screenshots.svelte";
    import Points from "$lib/Points.svelte";
    import Point from "$lib/Point.svelte";
    import Note from "$lib/Note.svelte";

    const facts = [
        { value: "0", label: "desyncs over 3.78 million ticks of random bot play" },
        { value: "~155 KB", label: "for a friend to join an explored world; their machine rebuilds the rest" },
        { value: "0", label: "floating-point instructions allowed in the simulation's compiled machine code" },
    ];
</script>

<SectionHead section={sectionAt("/rustvale")} />

<Summary>
    <p>
        Rustvale is a multiplayer co-op survival, farming and automation game set in procedurally generated voxel
        worlds you can dig through, with rivers, cliffs, caves and ore, and a robot town to build up. I'm building it in
        Rust with a team of AI agents, and friends play it together across Linux and Windows.
    </p>
    <p>
        There's no server deciding what happened. Every player's machine runs the whole simulation from the same
        inputs, so network traffic stays tiny however big the world gets, and there's no state to forge. The catch is
        that every machine has to agree bit for bit on every tick for the whole game. That one requirement shapes the
        codebase: what arithmetic is allowed, which data structures, how modules are cut and what gets checked before a
        change ships.
    </p>
    <p>
        It holds up. In one overnight run, bots playing at random saved and reloaded the game over seven thousand times
        across 3.78 million ticks, without a single mismatch.
    </p>
</Summary>

<KeyFacts {facts} />

<Screenshots shots={rustvaleScreenshots.slice(0, 1)} />

<Technical lead="Why I chose lockstep and what holds it, how it fails safe, how the module boundaries stay narrow, and what a friend downloads to join.">
    <Diagram
        name="lockstep"
        caption="Only inputs cross the network. Each machine computes the world itself, and the peers compare state hashes. The first difference stops the game and saves a record that replays to it."
    />

    <section aria-labelledby="lockstep" class="flex flex-col gap-5">
        <SubHead
            id="lockstep"
            eyebrow="The decision"
            heading="Deterministic lockstep: only inputs cross the network"
            lead="Peers exchange only their players' inputs, and each one runs the whole simulation itself. The price is that the simulation has to give bit-identical results on every machine, every tick, for the whole game."
        />
        <Points>
            <Point title="Why not send the state">
                Sending the world's state from a host would make every bot, machine and dug block a network cost, and
                would need a server that decides. Lockstep keeps the cost at the size of the players' inputs, the way
                Factorio does.
            </Point>
            <Point title="No floats, in machine code">
                Floating-point results can differ between CPUs and compilers, so simulation state is fixed point. Review
                rounds kept finding floats a source check can't see, inside macros, included files and standard-library
                helpers. So the guarantee is a scan of the simulation's compiled machine code for any float instruction.
                It even caught one in the standard library, where removing duplicates from a list of whole numbers
                compiled to a float instruction. That method is now banned in the simulation.
            </Point>
            <Point title="Rules the linter holds">
                The linter bans hash maps and hash sets, because their iteration order changes between runs, along with
                unchecked arithmetic and unchecked indexing. The simulation owns and seeds its own random number
                generators and runs on a fixed tick.
            </Point>
            <Point title="Where the scan runs">
                The float scan runs once after merge instead of on every branch, because it takes a couple of minutes
                each time. The full run catches a stray float within the hour, and fixing forward is cheaper.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="failsafe" class="flex flex-col gap-5">
        <SubHead
            id="failsafe"
            eyebrow="How it fails safe"
            heading="A disagreement stops the game and leaves evidence"
            lead="Every 60 ticks, each machine sends its peers a hash of its state. The first difference stops the game with the tick and both hashes, and saves this machine's record up to that tick so the desync can be replayed and tracked down. A peer that keeps sending inputs but stops sending hashes gets refused."
        />
        <Points>
            <Point title="Checked before merge">
                Every change replays a recorded game and compares its state hash, tick by tick, with the recording. If
                the hash moves and the change didn't say it meant to change the rules, the test fails. A rules change
                replaces the recording in its own commit.
            </Point>
            <Point title="Bots that try to break it">
                Bots play at random through hundreds of runs. On every tick they check the game's rules and compare
                against a second copy of the simulation, and at random ticks they save, reload and check that nothing
                drifted.
            </Point>
            <Point title="Hostile input refused">
                A crafted save, or a crafted world sent to someone joining, could hold an oversized chunk that passed the
                parser and then crashed the game while it was being hashed. A code review caught it before any player
                did, and the parser now refuses that chunk and says why.
            </Point>
            <Point title="Dev commands can't cheat">
                Dev commands ship in every build, turned off until enabled. A peer can send one, and the simulation
                decides whether it applies, so nobody can use one to cheat.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="shape" class="flex flex-col gap-5">
        <SubHead
            id="shape"
            eyebrow="Architecture"
            heading="Module boundaries, deepened once a feature works"
            lead="I build a feature to work first. Then an architecture pass narrows its module to a few entry points that say what the module is for, and a measured check keeps it that narrow."
        />
        <Points>
            <Point title="A thin shell over plain logic">
                Bevy is the engine, and I keep it at arm's length. A function that decides what to show, or how input
                maps to an action, takes plain data and returns plain data, so its test needs no window, renderer or
                engine. A test fails if any core crate ever depends on Bevy, and only the two client shells link it.
            </Point>
            <Point title="Interfaces are measured">
                A tool counts each module's public items, re-exports and the files that call into it, against a
                checked-in baseline. Once a module is narrowed, the merge gate refuses a change that grows it again, and
                growth anywhere else needs a stated reason in the pull request.
            </Point>
            <Point title="What erosion looks like">
                Before a deepening pass, two modules had eroded as features landed, the world's chunk module among them.
                Then a review round found a rule about where bodies can stand that only one of the four code paths
                changing the ground enforced. That's the defect a wide interface invites.
            </Point>
            <Point title="What narrowing buys">
                Narrowing one module's ground-height lookup took its callers from 133 sites in 63 files down to 9 in 5.
            </Point>
            <Point title="A feature deleted">
                Idle builder drones used to sleep and replay the ticks they missed when they woke. Review rounds broke
                that replay three rounds running. When I measured it, stepping every drone every tick cost under 1% of a
                tick at four drones, so I deleted sleep.
            </Point>
        </Points>
    </section>

    <Screenshots shots={rustvaleScreenshots.slice(1, 3)} />

    <section aria-labelledby="world" class="flex flex-col gap-5">
        <SubHead
            id="world"
            eyebrow="The world"
            heading="A friend joins an explored world with about 155 KB"
            lead="The world is generated chunk by chunk from seeds, so someone joining gets the seeds of the land already explored and rebuilds it locally. Claimed land is sent whole."
        />
        <Points>
            <Point title="The cost of joining">
                Joining a world with some digging, a claim and about two hundred explored chunks took about 155 KB. Each
                further chunk of land costs 13 bytes, its seed.
            </Point>
            <Point title="Nobody can map ahead">
                The host keeps the world's seed secret and hands out each chunk's seed only as players reach it, so a
                modified client can't map ore or caves in advance.
            </Point>
            <Point title="A world that heals">
                Outside player claims, the world is the seed plus a timed list of changes, and changes heal once enough
                game time passes with nobody nearby. That keeps saves small and lets far-off land be dropped and rebuilt
                exactly.
            </Point>
            <Point title="Generation keeps the same rules">
                Biomes, rivers that cut real channels, layered rock with cliffs and caves, and ore. Generation follows the
                simulation's no-float rules, so every peer generates the same chunk, and recorded chunk hashes catch any
                change that wasn't meant to move one.
            </Point>
        </Points>
    </section>

    <Screenshots shots={rustvaleScreenshots.slice(3)} />

    <Note>The game is about 460,000 lines of Rust.</Note>
</Technical>
