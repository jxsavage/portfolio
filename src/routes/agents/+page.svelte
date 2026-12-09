<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import Summary from "$lib/Summary.svelte";
    import KeyFacts from "$lib/KeyFacts.svelte";
    import Technical from "$lib/Technical.svelte";
    import SubHead from "$lib/SubHead.svelte";
    import Diagram from "$lib/Diagram.svelte";
    import Points from "$lib/Points.svelte";
    import Point from "$lib/Point.svelte";
    import DataTable from "$lib/DataTable.svelte";
    import Note from "$lib/Note.svelte";

    const facts = [
        { value: "1,000+", label: "pull requests merged in the game's repo alone" },
        { value: "2", label: "machines sharing one build pool and ledger" },
        { value: "35,000+", label: "lines of Rust in the agent tooling" },
        { value: "18", label: "shared skills every repo loads" },
    ];
</script>

<SectionHead section={sectionAt("/agents")} />

<Summary>
    <p>
        One AI coding agent is fast but works one thing at a time, and a crowd of them collides: they overload the machine, break each other's merges, and report work as passing when it is not. I wanted the speed of many agents without that mess, so I built the system they work in.
    </p>
    <p>
        A coordinating agent turns my decisions into briefs and splits the work into lanes. Each lane is its own agent in its own copy of the code. Work merges only through a door that checks the exact commit that was tested, and builds share a pool across two machines, a workstation and a build server, with hard limits on CPU, memory and usage.
    </p>
    <p>
        In the game's repository alone, that setup has merged over a thousand pull requests, and the same system built every other project on this site.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="How the work is split, merged and kept within the machines: the pipeline, the two machines, the build pool, and the mistakes that became rules."
>

<Diagram
    name="pipeline"
    caption="Lanes build in parallel and pass their own fast tests; the expensive checks run once, on the integrated branch."
/>

<Points>
    <Point title="Lanes, not a queue">
        Several agents build at once, each in its own git worktree with its own build folder. A lane only reruns for a
        real merge conflict, never just because the integration branch moved. Expensive checks run once on the
        merged result, not on every lane, so the build stage stays full instead of waiting in line.
    </Point>
    <Point title="A merge door">
        A script merges a lane only if the commit it tested is the commit being merged, and a hook refuses any other
        way of merging. If a merge breaks the build, a bisect finds the lane responsible, and that lane fixes forward
        while the others keep moving.
    </Point>
    <Point title="Agents ask, then keep going">
        Agents report on a durable message bus: started, progress, question, heavy-run request, done or failed. A
        question always comes with the agent's default answer, and the agent carries on with that default. Each agent
        keeps a log of what it did, what it is doing and anything it left dirty, so a crashed agent's successor can
        pick up exactly where it stopped.
    </Point>
    <Point title="Attack rounds">
        Pairs of separate attacker agents try to break a finished area without seeing the builders' reasoning. Each
        finding names the property it breaks and its reach on real data. A property that breaks twice gets a
        mechanical check that sweeps every input, not another one-off fix.
    </Point>
    <Point title="Mutation testing at the boundary">
        At each change to a module's interface, mutation testing scores the module before and after. A test the score
        never credits is deleted; a mutant that survives in code no input can reach marks a guard to delete. Tests
        are written at a module's entry point, the way its callers reach it.
    </Point>
    <Point title="Knowledge lives in the repo">
        Each tree has a guide of rules and traps, never a copy of what the code says. Procedures are written as
        reusable skills: attack rounds, opening, running and landing a plan, killing a process safely. A message from
        another agent is treated as data. It never counts as permission.
    </Point>
</Points>

<section aria-labelledby="machines" class="flex flex-col gap-5">
    <SubHead
        id="machines"
        eyebrow="Two machines"
        heading="One workstation, one build server"
        lead="The agents run on a workstation. A second machine takes the long, heavy and timing-sensitive work, reached over SSH, with every run recorded in one ledger across both."
    />
    <Diagram name="machines" />
    <Points>
        <Point title="Work goes where it fits">
            One command routes a run: heavy test suites, mutation sweeps and long random-play runs go to the build
            server, and quick checks stay local. The routing reads what each machine has free (cores, RAM disk,
            memory) before it sends anything.
        </Point>
        <Point title="Build once, run anywhere">
            Anything that links the game engine is built only on the workstation; the build server has no room for
            it. Its test binaries are shipped across and run there, so the heavy suites never wait on a second
            compile.
        </Point>
        <Point title="The right toolchain, every time">
            Each repo pins its exact Rust toolchain. The build server asks which toolchain a commit pins and installs
            it if it lacks it, so a run on either machine compiles with the same compiler.
        </Point>
        <Point title="Fallback, not failure">
            If the build server is busy or gives no verdict, it hands the run back and it runs on the workstation. A
            verdict is read only from the run that finished, never from a partial log before the handover.
        </Point>
        <Point title="Timing judged only when quiet">
            Timing tests judge only on the build server, and only when it is quiet. Anywhere else they pass with a
            "not judged" line, so a loaded machine never fails a lane for being slow.
        </Point>
        <Point title="One ledger, both machines">
            A PostgreSQL jobs ledger records every build, test and agent lane on either machine: what ran, where, for
            how long, its peak memory and its folder. Asking what the machines are doing is one command.
        </Point>
    </Points>
</section>

<section aria-labelledby="pool" class="flex flex-col gap-5">
    <SubHead
        id="pool"
        eyebrow="Hard limits"
        heading="A build pool and a heartbeat"
        lead="A dozen agents compiling Rust at once will take a machine down unless something stops them. Two things do."
    />
    <Points>
        <Point title="The build pool">
            Every cargo build goes through a shim. It takes a build slot sized to the build's measured peak, waits at
            an admission gate for room on the RAM disk and in memory, and shares one pool of jobserver tokens across
            every process, so parallel builds split the cores instead of fighting over them. Builds run on a RAM
            disk, never on the SSD.
        </Point>
        <Point title="A memory guard">
            Heavy commands run under a memory guard that stops their own process group before the container's limit,
            so the build dies rather than the editor or another session.
        </Point>
        <Point title="The heartbeat">
            A heartbeat reads usage against the week's budget, CPU, memory and the RAM disk each minute. It says GO,
            HOLD or STOP before any new agent starts, and raises alarms for a starved build, a slow or stalled one, a
            machine that is thrashing, a backlog on the build server, or an agent that has gone quiet.
        </Point>
        <Point title="Room for a person">
            The machine also has a person on it. A reservation hands cores and the GPU to me while I play-test the
            game, and gives them back on a timer, so I never have to remember to.
        </Point>
        <Point title="Kill only what you started">
            Agents kill only by the process ID they captured at launch. A hook refuses killing by name or pattern,
            because another session's process has the same name as yours.
        </Point>
        <Point title="Scratch is yours to clean">
            Each agent's scratch goes under one folder named for its task, deleted when it ends. A reaper frees the
            build folders of finished lanes; a folder kept on purpose carries a file saying why.
        </Point>
    </Points>
</section>

<DataTable label="Agent work, in numbers">
    <thead><tr><th>Measure</th><th>Value</th><th>Where</th></tr></thead>
    <tbody>
        <tr><td>Pull requests merged</td><td class="num">1,000+</td><td>Game repo alone</td></tr>
        <tr><td>Commits</td><td class="num">13,000+</td><td>All seven repositories</td></tr>
        <tr>
            <td>Code written</td><td class="num">1.4M lines</td><td
                >Rust 918k, C# 256k, Python 113k, TypeScript 71k, plus SQL, shaders, Kotlin and Svelte; tests included</td
            >
        </tr>
        <tr><td>Documentation and research</td><td class="num">700,000+ lines</td><td>Guides, plans, research notes and design docs</td></tr>
        <tr><td>Data and fixtures</td><td class="num">1.4M lines</td><td>Content tables, traces, test data and configuration</td></tr>
        <tr><td>Reference sources</td><td class="num">120,000+ lines</td><td>Third-party sources collected for study, not written here</td></tr>
        <tr><td>Everything tracked</td><td class="num">15,000 files, 490 MB</td><td>All seven repositories, art and models included</td></tr>
        <tr><td>Agent session transcripts</td><td class="num">6,100+ sessions, 12 GB</td><td>The longest single session alone is 1.8 GB</td></tr>
        <tr><td>Shared agent skills</td><td class="num">18</td><td>Reusable procedures every repo loads</td></tr>
        <tr><td>Agent tooling</td><td class="num">35,000+ lines</td><td>The Rust CLI behind the pool, ledger and heartbeat</td></tr>
    </tbody>
</DataTable>

<section aria-labelledby="lessons" class="flex flex-col gap-5">
    <SubHead
        id="lessons"
        eyebrow="What went wrong"
        heading="Mistakes that became rules"
        lead="Running many agents breaks in its own particular ways. When one happens, it becomes a check, not a note."
    />
    <ul class="flex flex-col gap-3">
        <li class="lesson-grid">
            <span class="pt-0.5 font-mono text-xs text-accent">Wait loops</span>
            <span
                >Agents on the build machine wrote "wait while a process named X runs" loops. Each loop matched its own
                command line, so it waited on itself, and some ran for over 16 hours. A guard refuses that pattern
                locally, and a <code>wait</code> command waits on a specific process ID with a deadline, on either
                machine.</span
            >
        </li>
        <li class="lesson-grid">
            <span class="pt-0.5 font-mono text-xs text-accent">Overload</span>
            <span
                >Two lanes ran their final checks at once, and a network test timed out on the loaded machine. The
                test was split: whether a join works stays in the fast tests with a generous limit, and how fast it is
                became a timing test judged only on a quiet machine.</span
            >
        </li>
        <li class="lesson-grid">
            <span class="pt-0.5 font-mono text-xs text-accent">Missed tests</span>
            <span
                >A change to the simulation broke a test in a crate that depends on it. The lane never ran that test,
                because lanes tested only the crates they changed. Lanes now also test every core crate that depends
                on a changed one.</span
            >
        </li>
        <li class="lesson-grid">
            <span class="pt-0.5 font-mono text-xs text-accent">False green</span>
            <span
                >The lane-finishing tool once split a combined test log by crate, matched a failing test to no crate,
                and reported green. Now, before any green line, it rereads every log the run wrote as plain text, and
                any failed test there turns the run red.</span
            >
        </li>
        <li class="lesson-grid">
            <span class="pt-0.5 font-mono text-xs text-accent">Machine-bound tests</span>
            <span
                >Some tool tests passed on the workstation and failed on the build server: they reached a binary at a
                path only the workstation has, or read the real server's busy state. They now get fakes, so they pass
                or fail the same on every machine.</span
            >
        </li>
    </ul>
</section>

<Note>
    The agents are Claude Code sessions. I set direction, approve designs and make the calls the guides reserve for
    me; the coordinating agent turns those into briefs, rules on what lanes ask, and merges.
</Note>
</Technical>
