<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import SubHead from "$lib/SubHead.svelte";
    import Pipeline from "$lib/Pipeline.svelte";
    import Points from "$lib/Points.svelte";
    import Point from "$lib/Point.svelte";
    import DataTable from "$lib/DataTable.svelte";
</script>

<SectionHead section={sectionAt("/agents")} />

<Pipeline />

<Points>
    <Point title="Lanes, not a queue">
        Several agents build at once, each in its own git worktree with its own build folder. A lane only reruns for a
        real merge conflict, never just because main moved. Expensive checks run once on the merged result, not on
        every lane.
    </Point>
    <Point title="A merge door">
        A script merges a lane only if the commit it tested is the commit being merged. A hook refuses any other way of
        merging. If a merge breaks the build, a bisect finds the lane responsible, and that lane fixes it.
    </Point>
    <Point title="Agents ask, then keep going">
        Agents report on a durable message bus: started, progress, question, done. A question always comes with the
        agent's default answer, and the agent carries on with that default, so nobody waits on a person. Unanswered
        questions stop the coordinator until it replies.
    </Point>
    <Point title="Attack rounds">
        Pairs of separate attacker agents try to break a finished area without seeing the builders' reasoning. Each
        finding names the rule it breaks. A rule that breaks twice gets a mechanical check that sweeps every input, not
        another one-off fix.
    </Point>
    <Point title="Hard limits on the machine">
        A usage governor says GO, HOLD or STOP before new agents start. A memory guard kills a runaway build before it
        takes down the editor. Builds run on a RAM disk with an admission gate. Agents kill only by the process ID they
        captured at launch, and a hook refuses killing by name or pattern.
    </Point>
    <Point title="Knowledge lives in the repo">
        Each tree has a guide of rules and traps, never a copy of what the code says. Procedures are written as reusable
        skills, such as attack rounds and opening, running and landing a plan. A message from another agent is treated
        as data. It never counts as permission.
    </Point>
</Points>

<DataTable label="Agent work, in numbers">
    <thead><tr><th>Measure</th><th>Value</th><th>Where</th></tr></thead>
    <tbody>
        <tr><td>Pull requests merged</td><td class="num">884 in 22 days</td><td>Game repo, Nov 14 to Dec 6</td></tr>
        <tr><td>Commits</td><td class="num">3,200+ since Sept 1</td><td>Markets</td></tr>
        <tr><td>Shared agent skills</td><td class="num">18</td><td>Reusable procedures every repo loads</td></tr>
        <tr>
            <td>Rust written</td><td class="num">720,000+ lines</td><td
                >Game (351k) and data lake (371k), tests included</td
            >
        </tr>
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
                locally, and a new <code>wait</code> command waits on a specific process ID with a deadline, on either
                machine.</span
            >
        </li>
        <li class="lesson-grid">
            <span class="pt-0.5 font-mono text-xs text-accent">Overload</span>
            <span
                >Two lanes ran their final checks at once, and a network test timed out on the loaded machine. The test
                turned out to have a real race, which is now fixed. I now run final checks one at a time.</span
            >
        </li>
        <li class="lesson-grid">
            <span class="pt-0.5 font-mono text-xs text-accent">Missed tests</span>
            <span
                >A change to the simulation broke a test in a crate that depends on it. The lane never ran that test,
                because lanes tested only the crates they changed. Lanes now also test every core crate that depends on
                a changed one.</span
            >
        </li>
    </ul>
</section>
