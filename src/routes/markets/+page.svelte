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
        { value: "0", label: "differences across 162 tables and 570 million rows when a build is rebuilt from scratch" },
        { value: "78", label: "programs that must fail to compile, one of them treating a missing value as zero" },
        { value: "255", label: "audit findings confirmed by a reproduction and two reviewers; 159 more refuted" },
        { value: "0.997", label: "daily correlation with Kenneth French's market factor, rebuilt without CRSP; size, momentum and reversal all above 0.979" },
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
        empty result can each mean "measured, and zero", "known to be none" or "never received", and only logic buried
        inside each query tells them apart. An audit confirmed 255 findings, and the worst of them could not be patched
        in SQL at all.
    </p>
    <p>
        I rebuilt it as a typed data lake in Rust. Five properties hold it, and each answers a question any finance
        team asks of its numbers. Missing data is a type, checked where data enters. Every value knows when it became
        known. A rebuild gives the same bytes, and history only grows. Data that fits no known format is refused, and
        the cost of refusing is named.
    </p>
    <p>
        The fifth property is an outside answer key. Kenneth French's data library publishes the factor returns that
        academic finance measures itself against: the market, size, momentum and short-term reversal. He builds them
        from CRSP and Compustat, the licensed reference datasets. The lake rebuilds the same factors from its own
        tables, without either, and its market factor matches his at 0.997 daily correlation, with size, momentum and
        reversal between 0.980 and 0.987. The pass margin was set before the first run. Matching an independent
        reference built from different sources is the strongest single check that the data underneath is right.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="Why the warehouse was replaced, then the design in five properties, each with its parallel in finance, the check that enforces it and what happened when it was tested. Then how it fails."
>
    <Diagram
        name="lake"
        caption="Same raw files. After: every value carries its meaning and the time it became known, and every build is checked by rebuilding it."
    />

    <section aria-labelledby="why" class="flex flex-col gap-5">
        <SubHead
            id="why"
            eyebrow="Why it changed"
            heading="A warehouse that looked fine"
            lead="Raw files were loaded into PostgreSQL, and 237 SQL models refined them in two stages into the tables research read. The models ran and the numbers looked plausible. An audit then traced every value from the source bytes to a decision."
        />
        <Points>
            <Point title="The audit">
                Each suspected bug needed a working reproduction and the agreement of two independent reviewers. 255
                findings passed, 159 were refuted and 58 stayed disputed. Of the first 115 confirmed, 56 sat in the
                warehouse's SQL.
            </Point>
            <Point title="Four classes">
                The SQL findings fell into four classes, and a type could rule out each one: reading the future,
                identity, absence and units. The first fix plan grouped 148 findings into 94 defects. 33 of those could
                not be patched in SQL; fixing them meant changing what a column means.
            </Point>
        </Points>
        <DataTable label="What the warehouse let through, by class">
            <thead><tr><th>Class</th><th>What SQL let through</th><th>How the lake rules it out</th></tr></thead>
            <tbody>
                <tr>
                    <td>Reading the future</td>
                    <td
                        >SEC's feed shifts filing times by hours. 146,158 filings landed in a trading session before
                        they were public.</td
                    >
                    <td>Every value carries the time it became known, and a computation only sees what was known by its as-of date.</td>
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
                    <td>One source's outage days stored as 448,347 real zeros across 851 days.</td>
                    <td>Measured, known-none and unknown are distinct states.</td>
                </tr>
                <tr>
                    <td>Units</td>
                    <td
                        >32 securities carried market values a thousand times too large, which made each the biggest
                        company in every sort.</td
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
            heading="Meaning in the types"
            lead="The transforms left SQL for typed Rust, tested in memory and mutation-tested. What was weighed:"
        />
        <Points>
            <Point title="Better SQL, rejected">
                SQL has no types that carry meaning, no fast tests and no mutation testing. Each of the four classes
                had a type-level design. More care, query by query, was the defence that had already failed.
            </Point>
            <Point title="A dataframe library, rejected">
                It checks columns only at run time. It is kept behind one crate that transforms cannot import, and a
                dependency boundary test holds that line.
            </Point>
            <Point title="Three designs, judged">
                Three designs went to three judges. Every judge showed that none of the three stopped a read of the
                future at compile time; one wrote a program that reads tomorrow's value and compiles. The chosen design
                inverts control, below. Its prototype compiled with 23 must-not-compile cases.
            </Point>
            <Point title="Where it stands">
                Production builds the lake every night. Retiring the warehouse is under way, and deleting its code is
                the open step.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="absence" class="flex flex-col gap-5">
        <SubHead
            id="absence"
            eyebrow="1. Missing data"
            heading="Missing data is a type, checked where data enters"
            lead="A value is measured, known to be none, or unknown. It is never a bare 0 or NULL. The type is defined once, in the core crate:"
        />
        <pre class="code-block"><code>{`pub enum Reading<T> {
    Measured(T),
    KnownNone,
    Unknown,
}`}</code></pre>
        <Points>
            <Point title="In finance terms">
                "The account earned $0 of interest" and "we never got the statement" are different facts. A report
                built from the second as if it were the first is wrong, and nothing on the page shows it.
            </Point>
            <Point title="What holds it">
                A reading has no arithmetic and no default, so it cannot be summed, ranked or turned into a zero
                without saying which case it is. 78 test programs must fail to compile. One of them defaults a source's
                missing value with <code>unwrap_or(0)</code>, and it fails: there is no such method.
            </Point>
            <Point title="Where it came from">
                One short-sale data source holds 448,347 readings across 851 days that are zero because the source was
                down, beside real zeros. Stored as numbers they are indistinguishable.
            </Point>
            <Point title="The number">
                In one mutation run, 281 of 365 planted bugs (77%) did not compile, because the lake's types have no
                default value. The tests caught all 84 that did.
            </Point>
            <Point title="How far to trust a value">
                Each value is graded. It is recorded (seen in a source file), expected (inferred by a stated rule), or
                missing with a named cause. A reader, person or agent, can tell from the value alone how far to trust
                it.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="asof" class="flex flex-col gap-5">
        <SubHead
            id="asof"
            eyebrow="2. Point-in-time data"
            heading="Every value knows when it became known"
            lead="Each value carries the time it became public. Instead of trusting each query to filter by date, the framework hands each computation a read-only view already cut to its as-of date, and calls it once per output row. A computation has no way to ask for the future."
        />
        <Points>
            <Point title="In finance terms">
                A restatement asks what was known on the original filing date. As-of data answers that for any past
                date, from the same tables.
            </Point>
            <Point title="Research can't get it wrong">
                A research idea is a function the framework calls once per row, with only the data known at that
                moment. It cannot do the join or the date cut wrong, because it never does them.
            </Point>
            <Point title="What holds it">
                The look-ahead check builds a table twice from the same raw files: once from all of them, and once from
                only the files fetched by an as-of date. A row the first build knew by that date that the second lacks
                or holds differently fails. It passed on the full real data set.
            </Point>
            <Point title="What SQL let through">
                SEC's feed shifts filing times by hours. The warehouse placed 146,158 filings in a trading session
                before they were public, which leaks news into a backtest.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="rebuild" class="flex flex-col gap-5">
        <SubHead
            id="rebuild"
            eyebrow="3. Reproducible builds"
            heading="Same inputs, same bytes, and history only grows"
            lead="A build's ID is a hash of its inputs and code. A rebuild from scratch is compared byte for byte with the build it replaces. A new build that rewrites past rows without an explanation is refused."
        />
        <Points>
            <Point title="In finance terms">
                Re-run last quarter's numbers and get the same bytes. A closed period stays closed unless a correction
                says why it changed.
            </Point>
            <Point title="The number">
                After a production fix, a rebuild from scratch was compared with the build before it: 162 tables and
                569,962,788 rows the same, with 0 differences.
            </Point>
            <Point title="No byte may move">
                A memory change is accepted on the same proof. Switching the memory allocator cut peak memory from 56.2
                GB to 35.3 GB, and all 43,746 output chunks were identical by checksum.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="refuse" class="flex flex-col gap-5">
        <SubHead
            id="refuse"
            eyebrow="4. Fail closed"
            heading="Data that fits no known format is refused"
            lead="Each source has a parser per version of its file format. A file that fits none of them is refused, never coerced."
        />
        <Points>
            <Point title="In finance terms">
                A regulator revises a filing form, or a bank changes its CSV export. Guessing silently corrupts every
                report downstream.
            </Point>
            <Point title="The number">
                21% of document files, 63,531 of 302,305, were held back until their layout was understood, rather
                than parsed by guess.
            </Point>
            <Point title="The cost, named">
                Refusing trades availability for correctness. A refusal holds every job downstream of it, and the next
                section shows a night it did.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="proof" class="flex flex-col gap-5">
        <SubHead
            id="proof"
            eyebrow="5. An outside answer key"
            heading="Rebuilding a published benchmark from scratch"
            lead="Kenneth French's data library publishes the daily factor returns that most academic finance is measured against, built from CRSP and Compustat. The lake rebuilds them from its own tables and sets them beside his. I treat it as a sanity check to observe and explain, not as proof."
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
            <Point title="In finance terms">
                Reconcile to the bank statement, not to your own old system. An outside answer key catches errors that
                your own checks all agree with.
            </Point>
            <Point title="How to read it">
                A correlation of 0.997 means the two series' daily moves line up almost exactly; 1 would be identical.
                Tracking error is how far apart they wander in a year.
            </Point>
            <Point title="A margin set in advance">
                The run is pinned, and the check fails when a pinned correlation falls more than 0.01 below its pin.
                The margin was set before any number existed. A held-out period from October 2025 reports correlation
                only, never a return level, so nothing is tuned toward it.
            </Point>
            <Point title="What it found">
                32 securities carried market values a thousand times too large. Before the fix, the size factor's
                daily correlation was 0.737. After the fix and two related rulings it is 0.9795; the check does not
                separate their effects.
            </Point>
            <Point title="Not done yet">
                Value, profitability and investment factors need book equity, which the lake does not build yet. No
                gate runs the check on every merge yet; that is the open step.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="fails" class="flex flex-col gap-5">
        <SubHead
            id="fails"
            eyebrow="How it fails"
            heading="Three failures, and what each one showed"
            lead="A design that refuses rather than guesses fails loudly. Two of these held a night's build and were fixed with the output proven unchanged. The third failed silently, and showed a gap in the monitoring."
        />
        <Points>
            <Point title="A refused zip">
                The Federal Reserve shipped its exchange-rate package with the same four files in a different order.
                The lake read that as an unknown format, refused it 16 times and held everything downstream for the
                night. The fix compares the files as a set; an added, dropped or renamed file is still refused. All 24
                orders give identical rows, and the step's whole output on the real file matched the old order's digest.
            </Point>
            <Point title="A memory limit">
                The nightly build was killed for memory 51 times in one night. One step's cost estimate was 6 times its
                input, and measurement showed 8.2. The new estimate of 11 took headroom under the container's limit
                from 0.24 GB to 7.4 GB. The rebuild after the fix is the one with 0 differences across 570 million
                rows.
            </Point>
            <Point title="Six collectors went quiet">
                Six data collectors had stopped fetching while every check stayed green. The watchdog checked that each
                night's steps ran, never that each source was fresh. The fix, a declared update schedule per source
                that the watchdog checks, is planned and not built yet.
            </Point>
        </Points>
    </section>

    <Note>
        Sources: the integrity audit, the typed-lake design, the factor check, the pull requests for each production
        fix, and the plans that decided the move and the retirement. The lake is 52 crates and about 371,000 lines of
        Rust, 52% of them tests.
    </Note>
</Technical>
