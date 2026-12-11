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
        { value: "~$0.0013", label: "in model calls for a run through a ten-stage route in a web app" },
        { value: "8", label: "page states the model chooses from; it writes no text, so it can't invent a fact" },
    ];
</script>

<SectionHead section={sectionAt("/crawler")} />

<Summary>
    <p>
        Crawlers usually break on each site's quirks. Every site loads differently, and each quirk gets its own
        hand-written rule, like waiting this long here or skipping that banner there. The rules pile up, and the next
        site needs more.
    </p>
    <p>
        So I split the job in two. A small, fast AI model makes the quick call on what a page is showing: the content, a
        list of results, a preview, an error, a bot check, or something still loading. It can't write a word. It only
        picks from a list I give it, with a probability for each choice. Ordinary code then does the careful part,
        pulling facts out of a page the model has called ready. The model can misjudge a page, but it can't put a wrong
        value into the data.
    </p>
    <p>It paces itself per site and stops when a site says no.</p>
</Summary>

<KeyFacts {facts} />

<Technical lead="How the model and the code split the work, where the model was wrong and how I fixed it, how remembered routes cut the model's cost, and the browser underneath.">
    <Diagram
        name="crawler"
        caption="The model picks a page state, code extracts only from a page called ready, and a remembered route skips the model until a control it expects is missing."
    />

    <section aria-labelledby="split" class="flex flex-col gap-5">
        <SubHead
            id="split"
            eyebrow="The decision"
            heading="A fast judgment from the model, careful extraction in code"
            lead="Most crawler code is special cases: wait this long on this site, retry that selector, skip this banner. Each one is really a guess about a page's state, written down as a rule. This crawler hands that judgment to a fast model and keeps code for the part code is good at."
        />
        <Points>
            <Point title="Eight page states">
                The model reads the page's text and picks one state: the content itself, a listing or search results, an
                abstract or preview, a document viewer, an error or missing item, a sign-in or paywall, a bot check, or
                still loading. The crawler waits, moves on or escalates based on that choice.
            </Point>
            <Point title="No rules per site">
                I never handle a page state by adding a wait, a retry or a site-specific rule. A new kind of page becomes
                a new state, described in words for the model, and every site benefits from it.
            </Point>
            <Point title="The model never writes">
                The decision model is a hosted third-party model that only picks from options. Text comes out of a page
                through deterministic extractors for web pages and PDFs, and only from a page the model has called
                ready.
            </Point>
            <Point title="Confidence it learns">
                Each choice records its probabilities and its margin over the next option, along with its cost and what
                happened next. Once five decisions on a question have led somewhere, the bar for acting becomes the
                lowest margin that worked.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="wrong" class="flex flex-col gap-5">
        <SubHead
            id="wrong"
            eyebrow="Measured"
            heading="Where the model was wrong, and the fix"
            lead="The model only sees text, so a state that's purely visual is invisible to it until it's described in words. I fixed its misreads with wording alone, measured on the pages that moved, with no new code."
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
                In early runs through a web app, every stall turned out to be a bug in the code around the model, like a
                success check that tested the wrong address. The model kept reporting that it was stuck, and never
                claimed success.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="memory" class="flex flex-col gap-5">
        <SubHead
            id="memory"
            eyebrow="Speed and cost"
            heading="Remembered routes, with the model as the fallback"
            lead="A model call costs time and money, so a route that worked gets replayed without asking the model. When a remembered control is missing from the page, the model decides again and the run carries on."
        />
        <Points>
            <Point title="Route memory">
                PostgreSQL remembers each route through a site's page states, and the controls that led nowhere. A known
                route replays without the model, and a known dead end isn't offered again.
            </Point>
            <Point title="Named controls">
                Navigation presses named controls by their role and label, and links, buttons, dropdowns, multi-selects
                and drag targets each have a typed handler. A route survives a site's layout change as long as its
                controls keep their names.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="browser" class="flex flex-col gap-5">
        <SubHead
            id="browser"
            eyebrow="The browser"
            heading="A browser extension that can only do a fixed set of things"
            lead="Pages built by script need a real browser. I kept the browser side deliberately simple, so all the decisions stay in code that can be tested."
        />
        <Points>
            <Point title="A Manifest V3 extension">
                The extension holds a WebSocket to a bridge and performs only a fixed set of named operations: open, wait
                for, navigate and close a tab, read the DOM with its links, and read a document's type and bytes. It runs
                no code it didn't ship with, so the bridge can't ask it for anything else.
            </Point>
            <Point title="Every message is checked">
                Every operation and reply is a typed shape, generated from one contract and parsed at the boundary. A
                reply that doesn't parse is an error, never a guess.
            </Point>
            <Point title="A view of the decisions">
                A panel beside the page draws what the model decided and why: each step's choice, the probabilities
                behind it, and whether it came from the model or from memory.
            </Point>
            <Point title="Containers too">
                Headed Chromium and Firefox also run in containers on a virtual display, driven through the same bridge,
                for work that shouldn't use a desktop browser.
            </Point>
        </Points>
    </section>

    <Note>The crawler and the browser bridge are about 9,600 lines of TypeScript on Deno.</Note>
</Technical>
