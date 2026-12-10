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
    import DataTable from "$lib/DataTable.svelte";
    import Note from "$lib/Note.svelte";

    const facts = [
        { value: "0", label: "desyncs over 7,355 save-and-reloads in 3.78 million ticks of random play" },
        { value: "0", label: "floating-point instructions allowed in the simulation's compiled machine code" },
        { value: "~155 KB", label: "for a friend to join an explored world; their machine rebuilds the rest" },
        { value: "2 of 38", label: "crates touch the game engine; the rest are plain, testable logic" },
    ];
</script>

<SectionHead section={sectionAt("/rustvale")} />

<Summary>
    <p>
        Rustvale is a multiplayer co-op survival, farming and automation game in procedurally generated voxel worlds
        you can dig through: rivers, cliffs, caves and ore, and a robot town to build up. I am building it in Rust
        with a team of AI agents, and friends play together across Linux and Windows.
    </p>
    <p>
        There is no server deciding what happened. Every player's machine runs the whole simulation from the same
        inputs, so the machines must agree bit for bit on every tick for the whole game. That one requirement shapes
        the codebase: what arithmetic is allowed, which data structures, how modules are cut and what is checked
        before a change ships.
    </p>
    <p>
        The checks hold. One overnight run of bots playing at random saved and reloaded the game 7,355 times over 3.78
        million ticks, with no state mismatch.
    </p>
</Summary>

<KeyFacts {facts} />

<Screenshots shots={rustvaleScreenshots.slice(0, 1)} />

<Technical
    lead="Why lockstep was chosen and what holds it, how it fails safe, how module boundaries are kept deep, what a friend downloads to join, and one result a player feels."
>
    <Diagram
        name="lockstep"
        caption="Only inputs cross the network. Each machine computes the world itself, and the peers compare state hashes; the first difference stops the game and saves a record that replays to it."
    />

    <section aria-labelledby="lockstep" class="flex flex-col gap-5">
        <SubHead
            id="lockstep"
            eyebrow="The decision"
            heading="Deterministic lockstep: only inputs cross the network"
            lead="Peers exchange only their players' inputs, and each runs the whole simulation itself. Network traffic stays tiny however big the world or the robot town grows, and there is no state to forge. The price is that the simulation must give bit-identical results on every machine, every tick, for the whole game."
        />
        <Points>
            <Point title="The option rejected">
                Sending the world's state from a host would make every bot, machine and dug block a network cost, and
                would need a server that decides. Lockstep keeps the cost at the size of the players' inputs, as
                Factorio does.
            </Point>
            <Point title="No floats, in machine code">
                Floating-point results can differ between CPUs and compilers, so simulation state is fixed point.
                Three review rounds found floats a source check cannot see: inside macros, in included files and in
                standard-library helpers. So the guarantee is a scan of the simulation's compiled machine code for any
                float instruction. It caught one in the standard library itself: removing duplicates from a list of
                whole numbers compiled to a float instruction, and that method is now banned in the simulation.
            </Point>
            <Point title="Rules the linter holds">
                The linter bans hash maps and hash sets from the code, because their iteration order changes between
                runs, along with unchecked arithmetic and unchecked indexing. The simulation owns and seeds its random
                number generators, and runs on a fixed tick.
            </Point>
            <Point title="Where the scan runs">
                The float scan runs in the full test run after merge, not on each branch before it. Scanning every
                branch would cost about 2.5 minutes each. The full run catches a float within the hour, and fixing it
                forward costs less.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="failsafe" class="flex flex-col gap-5">
        <SubHead
            id="failsafe"
            eyebrow="How it fails safe"
            heading="A disagreement stops the game and leaves evidence"
            lead="Every 60 ticks, each machine sends its peers a hash of its state. The first difference stops the game with the tick and both hashes, and saves this machine's record up to that tick, so the desync can be replayed and found. A peer that keeps sending inputs but stops sending hashes is refused."
        />
        <Points>
            <Point title="Checked before merge">
                A recorded game is replayed on every change, and its state hash is compared tick by tick with the
                recorded one. If the hash moves and the change did not say it meant to change the rules, the test
                fails. A rules change replaces the recording in its own commit, taken from the test's output.
            </Point>
            <Point title="Bots that try to break it">
                Bots play at random through hundreds of runs. On every tick they check the game's rules and compare
                against a second copy of the simulation. At random ticks they save, reload and check that nothing
                drifted. One overnight run: 126 games, 3.78 million ticks, 7,355 save-and-reloads, 0 hash mismatches.
            </Point>
            <Point title="Hostile input refused">
                A crafted save, or a crafted world sent to a joiner, could hold a chunk of about 263 KB that passed the
                parser and then crashed the game while it was hashed. A review that read the code found it before any
                player did. The parser now refuses such a chunk and names why.
            </Point>
            <Point title="Dev commands can't cheat">
                Dev commands ship in every build, off until enabled. A peer can send one, and the simulation decides
                whether it applies, so a peer cannot use one to cheat. An old save whose format has changed is refused
                rather than misread.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="shape" class="flex flex-col gap-5">
        <SubHead
            id="shape"
            eyebrow="Architecture"
            heading="Module boundaries, deepened once a feature works"
            lead="A feature is built to work first. Then an architecture pass narrows its module to a few entry points that say what the module is for, and a measured check keeps it that narrow."
        />
        <Points>
            <Point title="A thin shell over plain logic">
                Bevy is the engine, and it is kept at arm's length. A function that decides what to show, or how input
                maps to an action, takes plain data and returns plain data, so its test needs no window, renderer or
                game engine. A test fails if any core crate ever depends on the engine. Of 38 crates, only the two
                client shells link Bevy.
            </Point>
            <Point title="Interfaces are measured">
                A tool counts each module's public items, re-exports and the files that call into it, against a
                checked-in baseline. Once a module is narrowed, the merge gate refuses a change that grows it again.
                Growth elsewhere must carry a stated reason in the pull request. 11 modules are held this way.
            </Point>
            <Point title="What erosion looks like">
                Before a deepening pass, two modules' interfaces had eroded as features landed: the world's chunk
                module went from 111 public items to 133. A review round then found a rule about where bodies can stand that only one of
                the four code paths changing the ground enforced. That is the defect a wide interface invites.
            </Point>
            <Point title="The number">
                Narrowing one module's ground-height lookup took its callers from 133 sites in 63 files to 9 in 5.
            </Point>
            <Point title="A feature deleted">
                Idle builder drones used to sleep and replay the ticks they missed when they woke. Review rounds broke
                that replay in three rounds running. Measured, stepping every drone every tick cost under 2% of a tick
                at four drones, so sleep was deleted.
            </Point>
        </Points>
    </section>

    <Screenshots shots={rustvaleScreenshots.slice(1, 3)} />

    <section aria-labelledby="world" class="flex flex-col gap-5">
        <SubHead
            id="world"
            eyebrow="The world"
            heading="A friend joins an explored world with about 155 KB"
            lead="The world is generated chunk by chunk from seeds, so a joiner is sent the seeds of land already explored and rebuilds it locally. Claimed land is sent whole."
        />
        <Points>
            <Point title="The number">
                Joining a world with digs, a healed dig, a claim and 201 chunks known by seed took 155,362 bytes.
                Each further chunk of land travelled costs 13 bytes, its seed.
            </Point>
            <Point title="Nobody can map ahead">
                The host keeps the world's seed secret and hands out each chunk's seed only as players reach it, so a
                modified client can't map ore or caves in advance.
            </Point>
            <Point title="A world that heals">
                Outside player claims, the world is the seed plus a timed list of changes. Changes heal once enough
                game time has passed with nobody nearby. That keeps saves small and lets far land be dropped and
                rebuilt exactly.
            </Point>
            <Point title="Generation keeps the same rules">
                Biomes, rivers that cut real channels, layered rock with cliffs and caves, and ore. Generation follows
                the simulation's no-float rules, so every peer generates the same chunk, and recorded chunk hashes
                catch a change that was not meant to move one.
            </Point>
        </Points>
    </section>

    <Screenshots shots={rustvaleScreenshots.slice(3)} />

    <section aria-labelledby="feel" class="flex flex-col gap-5">
        <SubHead
            id="feel"
            eyebrow="What a player feels"
            heading="Stepping onto new ground no longer stalls"
            lead="Stepping onto ground that had not been built yet froze the game for 0.85 to 1.3 seconds. It now takes about 50 ms."
        />
        <Points>
            <Point title="The cause">
                Each chunk of ground was meshed twice: once as drawn, and once more at full detail, only to place
                grass and decor, and then thrown away. Now the ground is laid from the drawn mesh alone.
            </Point>
            <Point title="Proven unchanged">
                The recorded mesh hashes did not move, and at most 0.06% of pixels in before-and-after frames differ
                by more than 10%. The 50 ms is an estimate, nine times the measured per-chunk mean on a busy machine,
                not a measured frame.
            </Point>
        </Points>
    </section>

    <Note>
        On the integration branch today: 38 crates, about 460,000 lines of Rust and about 3,170 tests. Every number
        above is from the pull request or test run that produced it.
    </Note>
</Technical>
