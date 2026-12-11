<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import Summary from "$lib/Summary.svelte";
    import KeyFacts from "$lib/KeyFacts.svelte";
    import Technical from "$lib/Technical.svelte";
    import SubHead from "$lib/SubHead.svelte";
    import Diagram from "$lib/Diagram.svelte";
    import Note from "$lib/Note.svelte";

    const facts = [
        { value: "1,060+", label: "pull requests merged in the game's repo in 27 days" },
        { value: "<0.5%", label: "of those merges reverted" },
        { value: "85–96%", label: "C# mutation scores, up from 35–64%" },
    ];

    type Stage = { readonly title: string; readonly body: readonly string[] };

    const stages: readonly Stage[] = [
        {
            title: "Notes an agent could ignore",
            body: [
                "I started by keeping lessons as markdown notes in a repository, one per lesson. My design rules began there, among them composition over inheritance, errors as values and immutable data.",
                "The trouble is that a note doesn't enforce anything. A rule was only as good as an agent's reading of it.",
            ],
        },
        {
            title: "Each rule where it can be enforced",
            body: [
                "So I went through every note and moved it to the place that could enforce it best. Anything that must always or never happen became a hook or a check. A fact you can't avoid when editing a repository went into that repository's guide. A procedure for a particular moment became a skill.",
                "All of it lives in a shared root above every project, so each one loads the same rules without copies, and Claude Code and Codex read the same ones.",
            ],
        },
        {
            title: "Tests at the entry point, judged by mutation testing",
            body: [
                "I set two rules for tests. A test reaches a module the way its callers do, and a guard has to name a real value that can reach it. Mutation testing decides which tests and guards stay. It plants small bugs and checks whether any test notices.",
                "Mutation runs are slow, so they run after the merge instead of blocking it. In the game, the simulation crate is big enough that they run once, after a module is reworked.",
                "On the C# platform, mutation scores went from 35–64% to 85–96%, and the production code got smaller.",
            ],
        },
        {
            title: "Deep modules",
            body: [
                "I group code by what would be deleted together and give each module a narrow interface over real work. Moving code and narrowing its interface happen in separate passes, and the public surface gets counted before and after.",
                "Where I can make a bug fail to compile, that beats writing a test for it. Returning a domain type instead of a primitive is the usual way.",
                "One C# builder family went from 14 public types to 1.",
            ],
        },
        {
            title: "Adversarial attack rounds",
            body: [
                "Once an area is finished, pairs of attacker agents try to break it without seeing each other's work or the builders' notes. Every ruling on a finding names the property it protects, and a fix lands only with a run on real data.",
                "If the same property comes up in three rounds, it keeps regressing, and I want its root cause named before anyone fixes it again. If it broke twice, it gets a mechanical check that sweeps inputs.",
            ],
        },
        {
            title: "A message queue",
            body: [
                "Agents running in the background couldn't be messaged, so a question could sit for up to two hours waiting on an hourly poll. I replaced the polling with a durable message queue in SQLite. Each agent gets its own events, mail and log, and they survive a container crash, so a replacement agent picks up where the last one stopped.",
                "I also made sure no agent sits waiting on me. A question carries the agent's default answer and it goes ahead with that, and a permission prompt is denied right away with a hint to rewrite the command.",
            ],
        },
        {
            title: "A merge pipeline",
            body: [
                "Merges used to wait on me. Now each branch merges into an integration branch as soon as its pre-merge tests pass for what it touched, and the full regression run, attack rounds and mutation testing run once per batch on the combined result.",
                "A branch reruns only for a real textual conflict, never just because the integration branch moved. When a batch goes red, the system bisects it to the branch that caused it, and that branch fixes forward while the others keep merging. One merge script checks that the commit it merges is the commit that was tested, and a hook blocks every other way to merge.",
                "The game now merges about 39 pull requests a day.",
            ],
        },
        {
            title: "Admission control and job history",
            body: [
                "A dozen agents compiling Rust at once will take down a 32-thread machine. I moved builds to a RAM disk to spare the SSD and put every Rust build on the workstation into one machine-wide pool, which starts a build only when CPU, memory and disk have room. Before a new agent starts, a resource monitor checks usage against the subscription cap and says go, hold or stop.",
                "A jobs ledger in PostgreSQL, shared by the workstation and a build server, records each job's peak memory, disk and CPU time, and uses that history to admit and route the next run. A second ledger records the minutes agents lose to the machine, and why.",
            ],
        },
        {
            title: "An architecture pass after a feature works",
            body: [
                "Agents on parallel branches optimize for making their one change work, and over time the interfaces drift. So a read-only architect agent reviews each batch of merges and rules on every interface that grew, and a tool compares each module's interface with a checked-in baseline, so growth shows up in the pull request.",
                "Once a feature works, each module goes through four passes, one pull request each: deepen it, state its invariants, shrink it, then mutation-test it. In the game, deepening and shrinking must leave the simulation's state hashes unchanged.",
                "The game's voxel module went from 34 public items to 1.",
            ],
        },
    ];

    type Optimization = {
        readonly title: string;
        readonly problem: string;
        readonly mechanism: string;
        readonly result: string;
    };

    const optimizations: readonly Optimization[] = [
        {
            title: "Blind attacker pairs",
            problem: "A reviewer who reads the builder's reasoning inherits its blind spots.",
            mechanism:
                "Two attackers break the same area without seeing each other. Comparing what both found with what only one found estimates how much neither found.",
            result: "In one round, only half the defects were found by both attackers, which told me there was more to find.",
        },
        {
            title: "Measure before patching again",
            problem:
                "Idle drones in the game slept and replayed missed ticks when they woke up. Every review round found a new way the replay disagreed with a drone that stayed awake.",
            mechanism:
                "A property that breaks three rounds running points at the design. Before patching it a fourth time, I had the branch measure what sleep actually saved.",
            result:
                "Stepping every drone every tick cost 2.8% of a tick even at 16 drones. So I deleted sleep, along with its catch-up code, settings and tests.",
        },
        {
            title: "Probes written now, built once",
            problem: "Attackers need to run code, and build capacity is the bottleneck.",
            mechanism: "Attackers write their probes as tests without compiling them, and one branch later runs them all in a single build.",
            result: "A whole round's probes ran in one build and confirmed eight defects.",
        },
        {
            title: "A ledger of lost time",
            problem: "Agents lose time to the machine, and nobody sees where.",
            mechanism: "Each agent records the minutes it lost and the cause, and the summary ranks the next tooling fix.",
            result: "57% of the lost time was agents waiting for a build slot, so the build pool got the next round of work.",
        },
        {
            title: "Measuring what holds the GPU",
            problem: "There's one GPU, and many branches need screenshots of the game to judge their work.",
            mechanism: "I had every render run measured: build type, inputs, and how long it held the GPU.",
            result:
                "Debug builds held the GPU well over twice as long as release builds, and about one run in nine repeated inputs that had already been rendered. Now frames are reused when the inputs match.",
        },
        {
            title: "Hang detection that calibrates itself",
            problem: "A hand-set timeout is too short for some test binaries and far too long for others.",
            mechanism: "Each test binary's deadline comes from its own history in the jobs ledger.",
            result: "The deadline is twice the 90th percentile of that binary's recent green runs.",
        },
    ];
</script>

<SectionHead section={sectionAt("/agents")} />

<Summary>
    <p>
        A single AI coding agent is fast, but it works on one thing at a time. When I started running many at once,
        they overloaded the machine, broke each other's merges, and sometimes reported work as passing when it
        wasn't. I wanted the speed without those problems, so I built the system they work in.
    </p>
    <p>
        The agents write the code. I set the design, the rules and the gates. Every change goes through one merge
        gate that checks it is merging the exact commit that was tested. The expensive checks run once on the combined
        result, and when something fails, the system traces it back to the change that caused it. Because the checks
        are part of the structure, nobody has to remember to be careful.
    </p>
    <p>
        In 27 days the game's repository merged over 1,060 pull requests, and fewer than 1 in 200 had to be reverted.
        Every other project on this site was built the same way.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical lead="How the system grew, one problem at a time, and the smaller workflow fixes that made many agents faster and kept them honest.">
    <section aria-labelledby="stages" class="flex flex-col gap-6">
        <SubHead
            id="stages"
            eyebrow="Evolution"
            heading="How the system evolved"
            lead="Each stage took something I'd learned and turned it from advice an agent might follow into a mechanism that runs every time."
        />
        <ol class="flex flex-col border-t border-rule">
            {#each stages as stage, i (stage.title)}
                <li class="grid grid-cols-[2.25rem_1fr] gap-x-2 border-b border-rule py-5 sm:grid-cols-[3rem_1fr]">
                    <span class="pt-1 font-mono text-sm text-accent" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <div class="flex flex-col gap-2.5">
                        <h3 class="text-lg font-bold">{stage.title}</h3>
                        {#each stage.body as paragraph (paragraph)}
                            <p class="max-w-prose text-muted">{paragraph}</p>
                        {/each}
                    </div>
                </li>
            {/each}
        </ol>
        <Diagram
            name="pipeline"
            caption="The merge pipeline. Each branch passes its own pre-merge tests and merges through one script. The expensive checks run once on the integration branch, and a red result is bisected to its branch."
        />
    </section>

    <section aria-labelledby="optimizations" class="flex flex-col gap-6">
        <SubHead
            id="optimizations"
            eyebrow="Workflow optimizations"
            heading="What made many agents faster, and what kept them honest"
            lead="Each of these started as something that broke or ran slow."
        />
        <ul class="grid gap-4 sm:grid-cols-2">
            {#each optimizations as item (item.title)}
                <li class="flex flex-col gap-3 rounded-md bg-panel p-4">
                    <h3 class="text-lg font-bold">{item.title}</h3>
                    <dl class="flex flex-col gap-2 text-sm">
                        <div>
                            <dt class="font-mono text-xs tracking-wide text-muted uppercase">Problem</dt>
                            <dd>{item.problem}</dd>
                        </div>
                        <div>
                            <dt class="font-mono text-xs tracking-wide text-muted uppercase">Approach</dt>
                            <dd>{item.mechanism}</dd>
                        </div>
                        <div class="border-t border-rule pt-2">
                            <dt class="font-mono text-xs tracking-wide text-good uppercase">Result</dt>
                            <dd class="font-medium">{item.result}</dd>
                        </div>
                    </dl>
                </li>
            {/each}
        </ul>
    </section>

    <Note>
        The agents are Claude Code sessions. I set direction, approve designs and make the calls that need a person. A
        coordinating agent turns my decisions into briefs, answers the branches' questions, and handles the merges.
    </Note>
</Technical>
