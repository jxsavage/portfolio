<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import Summary from "$lib/Summary.svelte";
    import KeyFacts from "$lib/KeyFacts.svelte";
    import Technical from "$lib/Technical.svelte";
    import SubHead from "$lib/SubHead.svelte";
    import Diagram from "$lib/Diagram.svelte";
    import DataTable from "$lib/DataTable.svelte";
    import Note from "$lib/Note.svelte";

    const facts = [
        { value: "1,060+", label: "pull requests merged in the game's repo in 27 days" },
        { value: "<0.5%", label: "of those merges reverted" },
        { value: "85–96%", label: "C# mutation scores after tests moved to entry points, from 35–64%" },
        { value: "1,100 of 1,101", label: "agent questions answered on record" },
    ];

    type Stage = { readonly title: string; readonly body: readonly string[]; readonly evidence: string };

    const stages: readonly Stage[] = [
        {
            title: "A memory store",
            body: [
                "Lessons lived as markdown notes, one per lesson, in a repository that committed itself after every session. My design rules started there: composition over inheritance, errors as values, immutable data.",
                "The notes held knowledge but enforced nothing. A rule was only as good as an agent's reading of it.",
            ],
            evidence: "The store peaked at 138 notes, and its index had to be compacted by a third.",
        },
        {
            title: "A shared root, with each rule where it can be enforced",
            body: [
                "Every note was reviewed and moved to the strongest home that could hold it. A hook or check holds what must always or never happen. The owning repository's guide holds a fact an edit cannot avoid. A skill holds a procedure for a moment.",
                "The root sits above every project, so each one loads the same guide, skills and agents without copies. Claude Code and Codex read the same rules.",
            ],
            evidence:
                "The guide grew from 16 rules to 29, each with its reason in the commit that added it. 18 shared skills are available to every project, and each loads when its trigger comes up.",
        },
        {
            title: "Tests at the entry point, judged by mutation testing",
            body: [
                "A test reaches a module the way its callers do. A guard has to name a real value that can reach it. Mutation testing plants small bugs and checks whether any test notices; it decides which tests and guards stay.",
                "Mutation runs are slow, so they trail the merge. In the game they run once, after a module's rework, because one mutant of the large simulation crate took about 70 seconds to test.",
            ],
            evidence:
                "On the C# platform, five test projects went from 35–64% to 85–96%. Surviving mutants fell from 4,111 to 956, and the production code got smaller.",
        },
        {
            title: "Deep modules",
            body: [
                "Code is grouped by what would be deleted together, and each module gets a narrow interface over real work. Moving code and narrowing its interface are separate passes, with the public surface counted before and after.",
                "Where a mutant can be made unable to compile, that beats a test. Returning a domain type in place of a primitive does that.",
            ],
            evidence:
                "One C# builder family went from 14 public types and 43 members to 1 type and 3 members. Of 1,696 Rust mutants, 406 only swapped a primitive return for a constant; a domain type makes those impossible to write.",
        },
        {
            title: "Adversarial attack rounds",
            body: [
                "Pairs of attacker agents try to break a finished area without seeing each other or the builders' notes. Each ruling on a finding names the property it protects, and a fix lands only with a run on real data.",
                "A property ruled on in three rounds is a regression that keeps recurring. Its upstream cause (missing data, missing vocabulary or a wrong property) is named before another fix. A property that broke twice gets a mechanical check that sweeps inputs.",
            ],
            evidence:
                "Before rulings were tagged by property, one property broke in all five rounds of a series and nobody saw it. A gate now refuses a round's pull request until the latest attack and mutation results hold for its commit.",
        },
        {
            title: "A message queue",
            body: [
                "Agents running in the background could not be messaged, and a question waited up to two hours for an hourly poll. A durable SQLite message queue replaced the polling: events, mail and a log per agent, which survive a container crash so a successor resumes from the log.",
                "A question carries the agent's default answer, and the agent goes on with it. A permission prompt is denied at once with a hint to rewrite the command, so no agent sits waiting on a person.",
            ],
            evidence: "Of 1,101 questions agents have asked, all but one has a recorded answer.",
        },
        {
            title: "A pipeline, not a queue",
            body: [
                "Merges stopped waiting for me. Each parallel branch merges into an integration branch once the pre-merge suite passes for what it touched. The full regression run, attack rounds and mutation testing run once per batch, on the merged result.",
                "A branch reruns only for a textual conflict, never because the integration branch moved. A red result is bisected to the branch that caused it, which repairs it while the others keep merging. One merge script checks that the commit it merges is the commit that was tested, and a hook refuses every other way to merge.",
            ],
            evidence:
                "The game merged over 1,060 pull requests in 27 days, about 39 a day. About 5 were reverted, under half a percent, and about 25 more repaired a red integration branch.",
        },
        {
            title: "Admission control and ledgers",
            body: [
                "Builds moved to a RAM disk to spare the SSD. Every Rust build on the workstation draws from one machine-wide pool and starts only when CPU, memory and the RAM disk have room. A resource monitor checks usage against the subscription cap and answers GO, HOLD or STOP before a new agent starts.",
                "A jobs ledger in PostgreSQL, shared by the workstation and a build server, records each job's peak memory, disk and CPU time. It admits and routes each job by the 90th percentile of its last 30 green runs. A friction ledger records the minutes agents lose to the machine, and why.",
            ],
            evidence:
                "About 17,800 builds went through the pool in 30 days. They waited about as long as they ran: the hardware was the limit, and builds queued for it instead of overloading the machine.",
        },
        {
            title: "An architecture pass after a feature works",
            body: [
                "Agents on parallel branches optimize for making one change work, and the interfaces drift. A read-only architect agent reads each batch of merges and rules on every interface that grew. A tool counts each module's interface against a checked-in baseline, so growth shows in the pull request.",
                "After a feature works, each module goes through four passes, one pull request each: deepen, state its invariants, shrink, then mutation-test. Deepening and shrinking must leave the deterministic simulation's state hashes unchanged. An invariant pass may change them, with each change explained.",
            ],
            evidence:
                "In the game's voxel module, public items went from 34 to 1 and callers from 76 to 4. The simulation crate's public items went from 2,010 to 1,608, partly by moving code into new crates.",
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
                "Two attackers break the same area without seeing each other. Findings both made, against findings only one made, estimate how much neither found.",
            result: "One round found 8 defects, 4 of them by both attackers. An overlap of half means more defects remain to be found.",
        },
        {
            title: "Measure before patching again",
            problem:
                "Idle drones in the game slept and replayed missed ticks on waking. Each round found a new way the replay disagreed with a drone that stayed awake.",
            mechanism:
                "A property broken three rounds running points at the design. The branch measured what sleep saved before patching it a fourth time.",
            result:
                "Stepping every drone every tick cost under 1% of a tick at 4 drones and 2.8% at 16. Sleep was deleted with its catch-up code, three settings and their tests.",
        },
        {
            title: "Probes written now, built once",
            problem: "Attackers need to run code, and build capacity is the bottleneck.",
            mechanism: "Attackers write their probes as tests without compiling. One branch later runs them all in a single build.",
            result: "Ten probes from two attackers ran in one build: 8 confirmed defects, and 2 suspicions ruled out.",
        },
        {
            title: "Admission control",
            problem: "A dozen agents compiling Rust at once take a 32-thread machine down.",
            mechanism:
                "Each build takes a slot sized to its measured peak memory and waits for CPU, memory and disk room. All builds share one pool of compiler jobs.",
            result: "About 17,800 builds in 30 days spent about as long waiting for room as running.",
        },
        {
            title: "A ledger of lost time",
            problem: "Agents lose time to the machine, and nobody sees where.",
            mechanism: "Each agent records the minutes it lost and the cause. The summary ranks the next tooling fix.",
            result: "About 18,000 minutes were recorded in 30 days. 57% was waiting for a build slot, which justified the build pool work.",
        },
        {
            title: "Questions with a default answer",
            problem: "An agent that stops to ask a question stops working.",
            mechanism: "Every question carries the agent's default, and the agent continues on it. A hook flags any question left unanswered.",
            result: "1,101 questions, all but one answered on record.",
        },
        {
            title: "Measuring what holds the GPU",
            problem: "One GPU, and many branches that need screenshots of the game to judge their work.",
            mechanism: "Each render run was measured: build type, inputs and how long it held the GPU.",
            result:
                "Over 608 runs, a debug build held the GPU 99 s at the median against 37 s for release, and 11% of runs repeated identical inputs. Frames are now reused when the inputs match.",
        },
        {
            title: "Hang detection that calibrates itself",
            problem: "A hand-set timeout is too short for some test binaries and far too long for others.",
            mechanism: "Each test binary's deadline is derived from its own history in the jobs ledger.",
            result: "The deadline is twice the 90th percentile of that binary's last 30 green runs.",
        },
    ];
</script>

<SectionHead section={sectionAt("/agents")} />

<Summary>
    <p>
        One AI coding agent is fast but works on one thing at a time. A crowd of them overloads the machine, breaks
        each other's merges, and reports work as passing when it is not. I wanted the speed of many agents without
        that, so I built the system they work in.
    </p>
    <p>
        Agents write the code. I set the design, the rules and the gates. The system keeps its correctness in its
        structure: every change merges through one gate that checks the exact commit that was tested, expensive
        checks run once on the merged result, and a failure is traced back to the change that caused it.
    </p>
    <p>
        In 27 days the game's repository merged over 1,060 pull requests, and fewer than 1 in 200 was reverted. The
        same system built every other project on this site.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="How the system got here, one stage at a time, then the workflow optimizations that made many agents faster and kept them honest."
>
    <section aria-labelledby="stages" class="flex flex-col gap-6">
        <SubHead
            id="stages"
            eyebrow="Evolution"
            heading="How the system evolved"
            lead="Each stage moved a lesson from advice an agent might follow into a mechanism that applies every time."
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
                        <p class="max-w-prose rounded-sm bg-panel px-3 py-2 text-sm">
                            <span class="font-mono text-xs tracking-wide text-good uppercase">Evidence</span>
                            <span class="block pt-0.5">{stage.evidence}</span>
                        </p>
                    </div>
                </li>
            {/each}
        </ol>
        <Diagram
            name="pipeline"
            caption="The pipeline today. Parallel branches pass their own pre-merge tests and merge through one script. The expensive checks run once, on the integration branch, and a red result is bisected to its branch."
        />
    </section>

    <section aria-labelledby="optimizations" class="flex flex-col gap-6">
        <SubHead
            id="optimizations"
            eyebrow="Workflow optimizations"
            heading="What made many agents faster, and what kept them honest"
            lead="Each started as something that went wrong or ran slow, and ended as a mechanism with a number behind it."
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
                            <dt class="font-mono text-xs tracking-wide text-muted uppercase">Mechanism</dt>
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

    <DataTable label="Agent work, in numbers">
        <thead><tr><th>Measure</th><th>Volume</th><th>How much held up</th></tr></thead>
        <tbody>
            <tr>
                <td>Pull requests merged, game repo</td><td class="num">1,060+ in 27 days</td><td
                    >About 5 reverted (under 0.5%); about 25 repaired a red integration branch</td
                >
            </tr>
            <tr>
                <td>Builds admitted by the pool</td><td class="num">~17,800 in 30 days</td><td
                    >Waited about as long as they ran, queued for room</td
                >
            </tr>
            <tr><td>Agent questions</td><td class="num">1,101</td><td>All but one answered on record</td></tr>
            <tr>
                <td>Agent sessions</td><td class="num">7 coordinating</td><td
                    >About 6,200 subagent transcripts beneath them</td
                >
            </tr>
            <tr>
                <td>Code in the seven repositories</td><td class="num">~800k lines of Rust</td><td
                    >Plus about 256k of C#, 98k of Python and 70k of TypeScript, tests included</td
                >
            </tr>
            <tr>
                <td>Agent tooling</td><td class="num">~36,000 lines of Rust</td><td>About 13,000 of them tests</td>
            </tr>
        </tbody>
    </DataTable>

    <Note>
        The agents are Claude Code sessions. I set direction, approve designs and make the decisions the rules reserve
        for a person. A coordinating agent turns those into briefs, answers what the parallel branches ask, and merges.
    </Note>
</Technical>
