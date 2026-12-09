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
        { value: "0", label: "values the model writes into the data" },
        { value: "2", label: "roles: a model judges, code extracts" },
        { value: "9,600", label: "lines of TypeScript" },
        { value: "1", label: "typed bridge between code and the browser" },
    ];
</script>

<SectionHead section={sectionAt("/crawler")} />

<Summary>
    <p>
        Most web crawlers break constantly, because every site loads differently and each quirk gets its own hand-written rule: wait this long here, skip that banner there. The rules pile up, and the next site needs more.
    </p>
    <p>
        I split the job the way a person would. A small, fast AI model takes the quick judgment of what a page is showing: the content, a list of results, a preview, an error, or something still loading. Ordinary code then does the careful part, pulling the facts out of a page the model has called ready. The model never writes a value into the data, so its mistakes can cost a page, never corrupt the results.
    </p>
    <p>
        Where the model's time or cost matters, the crawler remembers the route through a site and replays it without asking; when a site changes and that shortcut stops working, the model takes over again and the crawl carries on.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="How the model and the code split the work, how fast paths and memory cut the model's cost, and the browser bridge underneath."
>

<Diagram
    name="crawler"
    caption="The model judges, code extracts, and a route memory lets known paths skip the model entirely."
/>

<section aria-labelledby="split" class="flex flex-col gap-5">
    <SubHead
        id="split"
        eyebrow="The idea"
        heading="System 1 judges, System 2 extracts"
        lead="Most crawler code is special cases: wait this long on this site, retry that selector, skip this banner. Each one is a guess about a page's state, written down as a rule. This crawler moves that judgment to a fast model and keeps the code for the part code is good at."
    />
    <Points>
        <Point title="The model judges each page">
            A small, fast hosted decision model reads the page's text and says which state it is in: the content
            itself, a listing or search results, an abstract or preview, a document in a viewer, an error or missing
            item, or still loading. The crawler waits, moves on or escalates on that verdict.
        </Point>
        <Point title="No special cases in code">
            A page state is never handled by adding a wait, a retry or a site-specific rule. Adding a site never means
            adding a pattern: a new kind of page is a new state, described in words for the model, and every site
            benefits from it.
        </Point>
        <Point title="Code does the extraction">
            Facts come out only through deterministic code, and only from a page the model has called ready. The
            model never writes a value into the output, so its mistakes can cost a page, not corrupt the data.
        </Point>
        <Point title="Verdicts with numbers">
            Each verdict carries the model's probabilities, its confidence and its margin over the next choice, and
            is recorded with its cost and its outcome. A change to a state's wording is measured on the pages it
            moved, before and after.
        </Point>
    </Points>
</section>

<section aria-labelledby="fast" class="flex flex-col gap-5">
    <SubHead
        id="fast"
        eyebrow="Speed and cost"
        heading="Code takes the hot paths, the model takes them back"
        lead="A model call costs time and money. Where those were measured as the bottleneck, code handles the page directly; where the code stops matching, the model steps back in and nothing is lost."
    />
    <Points>
        <Point title="Measured fast paths">
            Code takes over a page from the model only on a hot path, where the model's latency or cost was measured
            to matter. Everywhere else the model's judgment is cheaper than the code that would replace it.
        </Point>
        <Point title="Graceful fallback">
            When a site changes and the fast-path code stops matching, the model reads the page in its place and the
            crawl carries on. The miss is logged, and the code is repaired afterwards, not in the middle of a run.
        </Point>
        <Point title="Route memory">
            When the crawler navigates toward a goal, PostgreSQL remembers the route through each site's page states
            and the controls that led nowhere. A known route is replayed on the fast path without asking the model,
            and a known dead end is never tried twice.
        </Point>
        <Point title="Controls, not coordinates">
            Navigation presses named controls by their role and label: links, buttons, dropdowns, multi-selects and
            drag targets each have a typed handler. A route survives a site's layout change as long as its controls
            keep their names.
        </Point>
    </Points>
</section>

<section aria-labelledby="browser" class="flex flex-col gap-5">
    <SubHead
        id="browser"
        eyebrow="The browser"
        heading="A thin actuator over a typed bridge"
        lead="Pages that are built by script need a real browser. The browser side is kept deliberately dumb, so all the decisions stay in code that can be tested."
    />
    <Points>
        <Point title="A Manifest V3 extension">
            The extension holds a WebSocket to a bridge and performs only a fixed set of named operations: open,
            wait for, navigate and close a tab, read the DOM with its links, read a document's type and bytes. It
            runs no code it did not ship, so the bridge can ask for nothing else.
        </Point>
        <Point title="A typed door">
            Every operation and reply is a typed shape, parsed at the boundary; a reply that does not parse is an
            error, never a guess. The bridge forwards one checked operation at a time and decides nothing about a
            page.
        </Point>
        <Point title="A view of the decisions">
            A panel beside the page draws what the model decided and why: each step's verdict, the probabilities
            behind it, and whether it came from the model, the fast path or memory. Debugging a crawl starts there.
        </Point>
        <Point title="Containers too">
            Headed Chromium and Firefox also run in containers on a virtual display, driven through the same bridge,
            for work that should not use a desktop browser.
        </Point>
    </Points>
</section>

<DataTable label="Who does what">
    <thead><tr><th>Job</th><th>Done by</th><th>Why</th></tr></thead>
    <tbody>
        <tr><td>What is this page showing?</td><td>Fast model</td><td>A judgment from words, the same on every site</td></tr>
        <tr><td>What are the facts on it?</td><td>Extractor code</td><td>Deterministic, testable, never invents a value</td></tr>
        <tr><td>How do I get there again?</td><td>Route memory</td><td>Free once learned; falls back to the model</td></tr>
        <tr><td>Open, wait, read</td><td>Extension</td><td>A fixed set of typed operations, nothing more</td></tr>
    </tbody>
</DataTable>

<Note>
    Scale: about 9,600 lines of TypeScript on Deno across the crawler and the browser bridge. The decision model is a
    hosted model the crawler calls; the crawler, its states, memory and bridge are mine.
</Note>
</Technical>
