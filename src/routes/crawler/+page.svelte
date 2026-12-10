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
        { value: "8", label: "page states the model chooses from; it writes no text, so it can't invent a fact" },
        { value: "0", label: "bot checks it tries to defeat: a check stops the crawl, and a person decides" },
        { value: "3", label: "refusals from a site within two weeks, and the crawler stops visiting it for good" },
        { value: "~$0.0013", label: "in model calls for a run through a ten-stage route in a web app" },
    ];
</script>

<SectionHead section={sectionAt("/crawler")} />

<Summary>
    <p>
        Crawlers usually break on each site's quirks, because every site loads differently and each quirk gets its
        own hand-written rule: wait this long here, skip that banner there. The rules pile up, and the next site needs
        more.
    </p>
    <p>
        This one splits the job. A small, fast AI model makes the quick judgment of what a page is showing: the
        content, a list of results, a preview, an error, a bot check or something still loading. It can't write a
        word. It only picks from a list I give it, with a probability for each choice. Ordinary code then does the
        careful part, pulling the facts out of a page the model has called ready. So the model can misjudge a page,
        but it can't put a wrong value into the data.
    </p>
    <p>
        It is also built to stop. When a site asks whether a visitor is human, the crawler hands the tab to a person
        and never tries to get past the check. A site that refuses it three times in two weeks is dropped, and only a
        person can bring it back.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="How the model and the code split the work, where the model was wrong and what fixed it, how the crawler stops, how remembered routes cut the model's cost, and the browser underneath."
>

<Diagram
    name="crawler"
    caption="The model picks a page state, code extracts only from a page called ready, and a remembered route skips the model until a control it expects is missing."
/>

<section aria-labelledby="split" class="flex flex-col gap-5">
    <SubHead
        id="split"
        eyebrow="The decision"
        heading="A fast judgment from the model, careful extraction in code"
        lead="Most crawler code is special cases: wait this long on this site, retry that selector, skip this banner. Each one is a guess about a page's state, written down as a rule. This crawler moves that judgment to a fast model and keeps the code for the part code is good at."
    />
    <Points>
        <Point title="Eight page states">
            The model reads the page's text and picks one state: the content itself, a listing or search results, an
            abstract or preview, a document viewer, an error or missing item, a sign-in or paywall, a bot check, or
            still loading. The crawler waits, moves on or escalates on that choice.
        </Point>
        <Point title="Rejected: rules per site">
            A page state is never handled by adding a wait, a retry or a site-specific rule. A new kind of page is a
            new state, described in words for the model, and every site benefits from it.
        </Point>
        <Point title="Rejected: a model that writes">
            The decision model is a third-party hosted model that only picks from options. Text comes out of a page
            through deterministic extractors for web pages and PDFs, and only from a page the model has called ready.
        </Point>
        <Point title="Confidence it learns">
            Each choice carries its probabilities and its margin over the next option, recorded with its cost and its
            outcome. Once five decisions on a question have led somewhere, the bar for acting becomes the lowest
            margin that worked.
        </Point>
    </Points>
</section>

<section aria-labelledby="wrong" class="flex flex-col gap-5">
    <SubHead
        id="wrong"
        eyebrow="Measured"
        heading="Where the model was wrong, and the fix"
        lead="The model sees text only, so a state that is purely visual is invisible to it until it is described in words. Its misreads were fixed by wording, measured on the pages that moved, with no new code."
    />
    <DataTable label="Where the model was wrong, and the fix">
        <thead><tr><th>Page</th><th>Model said before</th><th>Fix</th><th>Model said after</th></tr></thead>
        <tbody>
            <tr>
                <td>A shop's search, still loading behind placeholder tiles</td>
                <td>Results list, 0.73 to 0.81</td>
                <td>One sentence describing placeholders under loading</td>
                <td>Loading, 0.96 to 0.98</td>
            </tr>
            <tr>
                <td>A shop's sale page showing no product</td>
                <td>Results list, 0.95 to 0.97</td>
                <td>The same sentence</td>
                <td>Loading, 0.63 to 0.64</td>
            </tr>
            <tr>
                <td>A complete article, first 6,000 characters shown</td>
                <td>Partial, 0.52 to 0.71</td>
                <td>Judge completeness on the whole text</td>
                <td>Complete, 0.98</td>
            </tr>
        </tbody>
    </DataTable>
    <Points>
        <Point title="When runs failed">
            In early runs through a web app, every stall was a bug in the code around the model, such as a success
            check that tested the wrong address. The model kept reporting that it was stuck, at 0.75 to 0.81, and
            never claimed success.
        </Point>
    </Points>
</section>

<section aria-labelledby="stop" class="flex flex-col gap-5">
    <SubHead
        id="stop"
        eyebrow="How it fails"
        heading="It stops, and a person decides"
        lead="Collection stands on two rules: it is legal, which means public pages, no login, and a hard stop on an explicit block, and it is gentle, paced so a site never has cause to block it."
    />
    <Points>
        <Point title="No bot check defeated">
            A bot check that outlasts the wait brings the tab forward and tells a person once. The automation never
            touches the challenge: a person answers it, and the record says a person passed it.
        </Point>
        <Point title="Three refusals, then stop">
            A refusal or a request to slow down is waited out. The third inside two weeks blocks the site
            permanently, and a block means stop, never bypass. Only a person can clear it, and the reason is recorded.
        </Point>
        <Point title="Fails closed">
            Each site gets a paced, jittered gap between requests and a daily budget. A corrupt record of a site's
            state stops the run rather than reading as open.
        </Point>
    </Points>
</section>

<section aria-labelledby="memory" class="flex flex-col gap-5">
    <SubHead
        id="memory"
        eyebrow="Speed and cost"
        heading="Remembered routes, with the model as the fallback"
        lead="A model call costs time and money, so a route that worked is replayed without asking the model. When the page no longer matches, the model decides again and the run carries on."
    />
    <Points>
        <Point title="Route memory">
            PostgreSQL remembers each route through a site's page states and the controls that led nowhere. A known
            route is replayed without the model, and when driving through a site a known dead end is not offered
            again.
        </Point>
        <Point title="Fallback to the model">
            When a remembered control is missing from the page, the model makes the decision instead.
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
        heading="A browser extension that can only do a fixed set of things"
        lead="Pages that are built by script need a real browser. The browser side is kept deliberately simple, so all the decisions stay in code that can be tested."
    />
    <Points>
        <Point title="A Manifest V3 extension">
            The extension holds a WebSocket to a bridge and performs only a fixed set of named operations: open, wait
            for, navigate and close a tab, read the DOM with its links, read a document's type and bytes. It runs no
            code it did not ship, so the bridge can ask for nothing else.
        </Point>
        <Point title="Every message is checked">
            Every operation and reply is a typed shape, generated from one contract and parsed at the boundary. A
            reply that does not parse is an error, never a guess.
        </Point>
        <Point title="A view of the decisions">
            A panel beside the page draws what the model decided and why: each step's choice, the probabilities
            behind it, and whether it came from the model or from memory.
        </Point>
        <Point title="Containers too">
            Headed Chromium and Firefox also run in containers on a virtual display, driven through the same bridge,
            for work that should not use a desktop browser.
        </Point>
    </Points>
</section>

<Note>
    Scale: about 9,600 lines of TypeScript on Deno across the crawler and the browser bridge. The decision model is
    a third-party hosted model; the crawler, its states, memory and bridge are mine.
</Note>
</Technical>
