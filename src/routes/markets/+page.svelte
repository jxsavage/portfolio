<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import SubHead from "$lib/SubHead.svelte";
    import Summary from "$lib/Summary.svelte";
    import KeyFacts from "$lib/KeyFacts.svelte";
    import Technical from "$lib/Technical.svelte";
    import Diagram from "$lib/Diagram.svelte";
    import Points from "$lib/Points.svelte";
    import Point from "$lib/Point.svelte";
    import DataTable from "$lib/DataTable.svelte";
    import Note from "$lib/Note.svelte";

    const facts = [
        { value: "255", label: "confirmed data defects found by the audit" },
        { value: "~190 GB", label: "of raw files from 34 public sources; 104 GB built" },
        { value: "0.997", label: "daily correlation with a published benchmark" },
        { value: "371,000", label: "lines of Rust, about 55 crates" },
    ];
</script>

<SectionHead section={sectionAt("/markets")} />

<Summary>
    <p>
        A market-research system is only as good as the data under it. Mine started on a conventional warehouse: SQL
        models in dbt over PostgreSQL, turning about ten years of public filings, prices and market data into tables.
    </p>
    <p>
        The hard part was never writing the queries. It was knowing what a value means. In SQL a 0, a NULL and an
        empty result can each mean "measured, and zero", "known to be none" or "not observed at all", and only
        business logic buried inside each query tells them apart. Add loose typing that silently coerces values, and
        joins that fan out and count rows twice, and errors pass without a sound. An audit confirmed 255 of them; one
        source alone had 448,347 readings stored as zeros on days it was simply down.
    </p>
    <p>
        I rebuilt it as a typed data lake in Rust, where the meaning lives in the types and the compiler enforces it.
        A value is measured, known to be none, or unknown, and code that treats a gap as a zero does not compile. Every
        value also carries when it became known, its company by date and its currency. Research, including the AI
        agents', goes through those typed interfaces instead of bespoke queries that must know each source's quirks.
        As proof, the lake rebuilds a landmark set of published academic benchmarks from its own tables and matches
        their daily moves with a correlation of 0.997.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="Where it started, what went wrong in the order it was found, what was decided, and where it ended up: each step from the dated audit, plan and research notes."
>
    <Diagram
        name="lake"
        caption="Before and after. The landed files are the same; what changed is that every value now carries its meaning in its type, and each property has a check that runs the build and compares."
    />

    <section aria-labelledby="start" class="flex flex-col gap-5">
        <SubHead
            id="start"
            eyebrow="Where it started"
            heading="A dbt warehouse that looked fine"
            lead="Landed files went into PostgreSQL as bronze, and 237 SQL models built them into silver and gold tables. Every research result was scored on those tables, and the build ran every night."
        />
        <Points>
            <Point title="What seemed fine">
                The models ran and the numbers looked plausible. But a column is just text or a number. Whether a
                date is when something happened or when it became public, whether a zero was measured or is a gap,
                and whether a join can match a row twice all live in business logic inside each query, written again
                by whoever writes the next one.
            </Point>
            <Point title="Why that matters here">
                Research on market data must never use a value before it was public, and must never treat "we did not
                see it" as "it was zero": a backtest that does either is fiction. Nothing in SQL could check that, so
                the only defence was care, query by query.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="sources" class="flex flex-col gap-5">
        <SubHead
            id="sources"
            eyebrow="Scale"
            heading="34 public sources, and every one has its quirks"
            lead="Part of the complexity is simply breadth: each feed has its own formats, its own release schedule and its own way of saying nothing. About 190 GB of raw files land from them, covering about ten years; the lake builds 104 GB of typed tables from those files, and the largest raw archives sit in cold storage beside them."
        />
        <DataTable label="The lake's sources, by kind">
            <thead><tr><th>Kind</th><th>Sources</th><th>Raw size</th></tr></thead>
            <tbody>
                <tr>
                    <td>Filings and fundamentals</td>
                    <td
                        >SEC EDGAR submissions and form index, the text of 8-K filings, company facts, insider trades,
                        13F and N-PORT holdings, fund series and classes, merger filings</td
                    >
                    <td class="num">~170 GB</td>
                </tr>
                <tr>
                    <td>Reference and identity</td>
                    <td>Security reference data, OpenFIGI identifier mappings, the Nasdaq symbol directory</td>
                    <td class="num">~9.7 GB</td>
                </tr>
                <tr>
                    <td>Short interest and borrow</td>
                    <td
                        >FINRA short interest and the OTC daily list, Reg SHO threshold lists, SEC fails-to-deliver,
                        broker short availability and margin requirements, borrow-fee samples</td
                    >
                    <td class="num">~5.8 GB</td>
                </tr>
                <tr>
                    <td>Prices and market structure</td>
                    <td>Daily prices and corporate actions, auctions, options, ticker events</td>
                    <td class="num">~4 GB</td>
                </tr>
                <tr>
                    <td>Macro series</td>
                    <td
                        >Treasury bill rates and yield curve, BEA and BLS releases, Federal Reserve G.17, H.10 and Z.1,
                        economic policy uncertainty, the Federal Register</td
                    >
                    <td class="num">~1 GB</td>
                </tr>
                <tr>
                    <td>News and attention</td>
                    <td>News feeds, press-release wires, public attention measures</td>
                    <td class="num">~0.6 GB</td>
                </tr>
                <tr>
                    <td>Factor benchmark</td>
                    <td>Kenneth French's daily factor files, the reference the lake is checked against</td>
                    <td class="num">2 MB</td>
                </tr>
            </tbody>
        </DataTable>
    </section>

    <section aria-labelledby="zero" class="flex flex-col gap-5">
        <SubHead
            id="zero"
            eyebrow="The central example"
            heading="What does a zero mean?"
            lead="In the warehouse, a 0, a NULL or a missing row could mean three different things, and the difference lived in each query's own logic. In the lake it is a type, defined once in the core crate."
        />
        <pre class="code-block"><code>{`pub enum Reading<T> {
    Measured(T),
    KnownNone,
    Unknown,
}`}</code></pre>
        <Points>
            <Point title="The compiler refuses a guess">
                A reading has no arithmetic and no default, so it cannot be summed, ranked or turned into a zero
                without saying which of the three cases it is. A test program that defaults a source's gap to zero,
                <code>c.unwrap_or(0)</code>, is kept as one of 71 programs that must fail to compile, and it does:
                there is no such method.
            </Point>
            <Point title="What it prevents, on real data">
                One short-sale data source holds 448,347 readings across 851 days where every value is zero because
                the source was down, beside real zeros. Stored as numbers they are indistinguishable; read as
                <code>Reading</code> they cannot be confused.
            </Point>
            <Point title="Types instead of tribal knowledge">
                Research ideas are written as registered features: typed row functions over a view already cut at the
                session's close. An agent exploring the data reads through those interfaces rather than writing a
                query that must know every source's quirks, so the nuance is enforced, not remembered.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="wrong" class="flex flex-col gap-5">
        <SubHead
            id="wrong"
            eyebrow="What went wrong"
            heading="An audit, then attacks, then a benchmark"
            lead="The reasons arrived in this order, each with its evidence."
        />
        <ul class="flex flex-col gap-3">
            <li class="lesson-grid">
                <span class="pt-0.5 font-mono text-xs text-accent">The audit</span>
                <span
                    >An integrity audit mapped everything from vendor bytes to a decision in eleven areas, and gave each
                    suspicion to a prover and two skeptics: one reproducing from scratch, one attacking whether the bug
                    is reachable. 255 findings were verified by all three, and 58 more disputed. Of the first 115
                    verified, 56 sat in the warehouse's SQL.</span
                >
            </li>
            <li class="lesson-grid">
                <span class="pt-0.5 font-mono text-xs text-accent">Four classes</span>
                <span
                    >The SQL findings fell into four classes, each of which a type could rule out: reading the future,
                    identity, absence, and units. The first fix plan grouped 148 findings into 94 defects, 33 of them
                    structural: needing a change to what the data means, not a patch.</span
                >
            </li>
            <li class="lesson-grid">
                <span class="pt-0.5 font-mono text-xs text-accent">Raw files</span>
                <span
                    >Measured on the raw files: one short-sale data source has 448,347 readings across 851 days where
                    every value is zero because the source was down, beside real zeros. A table that stores both as 0
                    cannot tell them apart.</span
                >
            </li>
            <li class="lesson-grid">
                <span class="pt-0.5 font-mono text-xs text-accent">Attacks</span>
                <span
                    >Attacks on the lake's own tables kept finding the warehouse wrong: dates known before they were
                    public, measured zeros where nothing was observed, rows counted twice, identity guessed. The
                    conclusion, in the plan: every result scored on the warehouse is not evidence.</span
                >
            </li>
            <li class="lesson-grid">
                <span class="pt-0.5 font-mono text-xs text-accent">Benchmark</span>
                <span
                    >The benchmark check below found 32 securities carrying market values a thousand times too large,
                    which made each the biggest company in every sort.</span
                >
            </li>
        </ul>
        <DataTable label="What the warehouse let through, by class">
            <thead><tr><th>Class</th><th>What SQL let through</th><th>How the lake rules it out</th></tr></thead>
            <tbody>
                <tr>
                    <td>Reading the future</td>
                    <td
                        >Insider trades known from the filing date plus one, ignoring when the filing was actually
                        accepted; today's industry code and address stamped on every past session.</td
                    >
                    <td
                        >Every value carries the time it became known, and a transform only ever sees a view cut at its
                        row's decision time. A read of the future does not compile.</td
                    >
                </tr>
                <tr>
                    <td>Identity</td>
                    <td
                        >Identity was the ticker string, so a reused symbol joined two companies; share-class symbols
                        written with a space stopped joining at all.</td
                    >
                    <td>Ticker, security and company are distinct types, converted only with a date.</td>
                </tr>
                <tr>
                    <td>Absence</td>
                    <td>Outage days stored as real zeros, indistinguishable from a measured zero.</td>
                    <td>Measured, known-none and not-observed are distinct states, with a coverage flag per source.</td>
                </tr>
                <tr>
                    <td>Units</td>
                    <td
                        >Foreign-currency cash and revenue divided by a US-dollar market value; share counts with no
                        split basis set against prices on another.</td
                    >
                    <td>Currency and split basis live in the type, so mixing them is a compile error.</td>
                </tr>
            </tbody>
        </DataTable>
    </section>

    <section aria-labelledby="decision" class="flex flex-col gap-5">
        <SubHead
            id="decision"
            eyebrow="The decision"
            heading="Types, not more care"
            lead="The transforms left SQL for typed Rust, tested in memory and mutation-tested. What was weighed:"
        />
        <Points>
            <Point title="Why not better SQL">
                SQL had no types carrying meaning, no fast tests and no mutation testing, and each of the four
                defect classes had a type-level design. A dataframe library checks columns only at run time, so it
                was kept behind one crate that transforms cannot import.
            </Point>
            <Point title="Designs, judged">
                Three designs went to three judges. Every judge showed that none of the three stopped a read of the
                future at compile time; one wrote a program that reads tomorrow's value and compiles. The chosen design
                inverts control: a transform never holds a time or a table, and is called once per output row with a
                view already cut at that row's time. Its prototype compiled with 23 must-not-compile cases.
            </Point>
            <Point title="One language end to end">
                Two implementations of "how we get data" was the smell the audit kept finding, so Rust became the
                language for ingestion, the lake and the decision logic alike. PostgreSQL keeps the transactional state;
                analytics live in Parquet and Arrow files.
            </Point>
            <Point title="Retiring the warehouse">
                The plan to retire it found research still reading it: 40 of 56 analysis modules. The
                plan moves them to the lake and has production build the lake every night, switching to a new build
                only when it rebuilds byte for byte and its checks pass.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="ended" class="flex flex-col gap-5">
        <SubHead
            id="ended"
            eyebrow="Where it ended up"
            heading="Every inconsistency counted and explained"
            lead="The lake is judged against the source files, never against the SQL it replaced. A difference from the old SQL is a question to answer with the files that show it, and what the files cannot settle is graded, not guessed."
        />
        <Points>
            <Point title="Three grades on every value">
                A value is measured (sighted in the files), claimed (inferred under a stated rule) or not observed,
                with a named cause. A reader, person or agent, can tell from the value alone how far to trust it.
            </Point>
            <Point title="A known-errors ledger">
                Each area's open gaps are kept with their reach on real data. Industry sectors come from today's list,
                so of 25.9 million sector cells 55.6% are claims and 44.4% not observed, and none is passed off as
                measured. Of 124,660 delisting windows, 87,904 are not observed.
            </Point>
            <Point title="Gaps that close, visibly">
                For the 2,658,988 bars of 3,099 symbols with a split after them, successive fixes moved measured from
                74.9% to 78.0% and not observed from 10.9% to 6.6%, each move explained by its ruling.
            </Point>
            <Point title="Stable enough to build on">
                Before anything was built on it, every look-ahead check passed on real data, and no source family's latest attack found
                a clear defect in existing code.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="proof" class="flex flex-col gap-5">
        <SubHead
            id="proof"
            eyebrow="The proof"
            heading="Rebuilding a landmark benchmark from scratch"
            lead="Kenneth French's data library publishes the daily factor returns that most academic finance is measured against, built from CRSP and Compustat. The lake rebuilds them from its own tables and sets them beside his. In the owner's words, it is 'a thing to observe and explain, not a fact, but realistically a great sanity check'."
        />
        <DataTable label="The lake's factors against French's, pinned run">
            <thead><tr><th>Factor</th><th>Daily correlation</th><th>Monthly correlation</th><th>Tracking error</th></tr></thead>
            <tbody>
                <tr><td>Market</td><td class="num">0.9970</td><td class="num">0.9963</td><td class="num">1.50 %/yr</td></tr>
                <tr><td>Market less the bill rate</td><td class="num">0.9970</td><td class="num">0.9965</td><td class="num">1.49 %/yr</td></tr>
                <tr><td>Size (small less big)</td><td class="num">0.9795</td><td class="num">0.9817</td><td class="num">2.71 %/yr</td></tr>
                <tr><td>Momentum</td><td class="num">0.9861</td><td class="num">0.9864</td><td class="num">3.14 %/yr</td></tr>
                <tr><td>Short-term reversal</td><td class="num">0.9873</td><td class="num">0.9774</td><td class="num">2.68 %/yr</td></tr>
            </tbody>
        </DataTable>
        <Points>
            <Point title="How to read it">
                A correlation of 0.997 means the two series' daily moves line up almost exactly; 1 would be lockstep.
                Tracking error is how far apart they wander in a year.
            </Point>
            <Point title="It found real bugs">
                Before the share-count fix, the size factor's daily correlation was 0.737. The cause was 32 securities
                with market values a thousand times too large, each the biggest company in every sort. Fixing it lifted
                size to 0.9795 and the market to 0.9970, from 0.9869.
            </Point>
            <Point title="What is not built">
                Value, profitability and investment factors sort on book equity, which the lake does not build yet, so
                they are not compared.
            </Point>
            <Point title="Held, not tuned">
                The run is pinned as a baseline, and the check exits with an error when a pinned correlation falls
                more than 0.01 below its pin, a margin set before any number existed. A held-out period from October
                2025 reports correlation only, never a return level, so nothing is tuned toward it. Wiring the check
                into every core merge is the open step.
            </Point>
        </Points>
    </section>

    <DataTable label="Supporting properties and how each is held">
        <thead><tr><th>Property</th><th>How it is held</th></tr></thead>
        <tbody>
            <tr>
                <td>Same inputs, same bytes</td>
                <td>A build's ID is a hash of its inputs and code; <code>lake same</code> rebuilds from nothing and compares byte for byte.</td>
            </tr>
            <tr>
                <td>No look-ahead</td>
                <td
                    >The table is built twice from the same landed files: from everything, and from only what was
                    fetched by a cut T. A row the first knew by T that the second lacks or holds differently fails.</td
                >
            </tr>
            <tr>
                <td>History only grows</td>
                <td>Each build is compared with the current one; unexplained changed rows are flagged to a bound and refused past it.</td>
            </tr>
            <tr>
                <td>Wrong uses don't compile</td>
                <td>Compile-fail tests, and a fence test that refuses a transform reaching storage internals.</td>
            </tr>
            <tr>
                <td>Tests that matter</td>
                <td>Mutation testing at module boundaries keeps tests that catch real changes and deletes guards for impossible states.</td>
            </tr>
        </tbody>
    </DataTable>

    <Note>
        Sources: the integrity audit, the typed-lake design, the lake's known-errors
        ledger, the factor check, and the plans that decided the move and the retirement.
    </Note>
</Technical>
