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
        { value: "0", label: "differences across 570 million rows when the lake is rebuilt from scratch" },
        { value: "0.997", label: "daily correlation with Kenneth French's market factor, rebuilt without CRSP" },
        { value: "255", label: "data problems an audit confirmed in the old warehouse" },
    ];
</script>

<SectionHead section={sectionAt("/markets")} />

<Summary>
    <p>
        A market-research system is only as good as the data under it. Mine started on a conventional warehouse, with
        SQL models in dbt over PostgreSQL turning about ten years of public filings, prices and market data into
        tables.
    </p>
    <p>
        The danger in a warehouse like that is a number that looks right and is wrong. When one short-selling feed
        went down, the warehouse stored its missing days as zeros, so research saw short selling stop. More than
        146,000 filings were dated before they were public, so backtests traded on news nobody had yet. An audit
        confirmed 255 problems like these. Each one broke a rule the data should always obey, and SQL had no way to
        state those rules. All it could do was hope every query followed them.
    </p>
    <p>
        So I rebuilt it as a typed data lake in Rust, where those rules live in the types and the compiler enforces
        them. Five properties hold it up. Missing data is its own type, checked where data comes in. Every value knows
        when it became known. A rebuild produces the same bytes, and history only grows. Data that doesn't fit a known
        format gets refused.
    </p>
    <p>
        The fifth is an outside answer key. The lake rebuilds Kenneth French's market, size, momentum and short-term
        reversal factors from its own tables, without the CRSP and Compustat data he builds them from. Its market
        factor matches his at 0.997 daily correlation, and the other three all land above 0.979. I set the pass margin
        before the first run. Matching an independent benchmark built from different sources is the strongest single
        check that the data underneath is right.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical lead="Why I replaced the warehouse, the design in five properties, and how it fails.">
    <Diagram
        name="lake"
        caption="The raw files stay the same. In the lake, every value carries its meaning and the time it became known, and every build is checked by rebuilding it."
    />

    <section aria-labelledby="why" class="flex flex-col gap-5">
        <SubHead
            id="why"
            eyebrow="Why it changed"
            heading="A warehouse that looked fine"
            lead="Raw files went into PostgreSQL, and a stack of SQL models refined them into the tables research used. The models ran and the numbers looked plausible. Then I had an audit trace every value from the source bytes to a decision."
        />
        <Points>
            <Point title="The audit">
                Every suspected bug needed a working reproduction and the agreement of two independent reviewers. 255
                findings passed, and about half of the first ones confirmed sat in the warehouse's own SQL.
            </Point>
            <Point title="Four classes">
                The SQL findings fell into four classes, and a type could rule out each one: reading the future,
                identity, absence and units. About a third of the defects couldn't be patched in SQL at all, because
                fixing them meant changing what a column means.
            </Point>
        </Points>
        <DataTable label="What the warehouse let through, by class">
            <thead><tr><th>Class</th><th>What SQL let through</th><th>How the lake rules it out</th></tr></thead>
            <tbody>
                <tr>
                    <td>Reading the future</td>
                    <td
                        >SEC's feed shifts filing times by hours, so more than 146,000 filings landed in a trading
                        session before they were public.</td
                    >
                    <td>Every value carries the time it became known, and a computation only sees what was known by its as-of date.</td>
                </tr>
                <tr>
                    <td>Identity</td>
                    <td
                        >Identity was the ticker string, so a reused symbol joined two companies, and share-class symbols
                        written with a space stopped joining at all.</td
                    >
                    <td>Ticker, security and company are distinct types, converted only with a date.</td>
                </tr>
                <tr>
                    <td>Absence</td>
                    <td>One source's outage days stored as hundreds of thousands of real zeros.</td>
                    <td>Measured, known-none and unknown are distinct states.</td>
                </tr>
                <tr>
                    <td>Units</td>
                    <td
                        >A few dozen securities carried market values a thousand times too large, which made each one
                        the biggest company in every sort.</td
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
            heading="Why typed Rust"
            lead="Each of the four classes can be ruled out by a type, so I moved the transforms from SQL to Rust, where they're tested in memory and mutation-tested."
        />
        <Points>
            <Point title="Why not better SQL">
                SQL types can't carry what a value means, and SQL has no fast unit tests or mutation testing. Careful
                review, query by query, is exactly what had already failed.
            </Point>
            <Point title="Why not a dataframe library">
                A dataframe only checks its columns when the code runs. The lake still uses one to read files, behind a
                single crate that transform code isn't allowed to import.
            </Point>
            <Point title="Picking the design">
                I drafted three designs and had each one reviewed independently. All three still let code read a future
                value and compile, and one review proved it with a working program. The design I picked inverts
                control, so the framework calls each computation with data already cut to its date. Its prototype passed
                every case of code that must not compile.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="absence" class="flex flex-col gap-5">
        <SubHead
            id="absence"
            eyebrow="1. Missing data"
            heading="Missing data is a type, checked where data enters"
            lead="A value is measured, known to be none, or unknown. It's never a bare 0 or NULL. The type is defined once, in the core crate."
        />
        <pre class="code-block"><code>{`pub enum Reading<T> {
    Measured(T),
    KnownNone,
    Unknown,
}`}</code></pre>
        <Points>
            <Point title="What holds it">
                A reading has no arithmetic and no default, so you can't sum it, rank it or turn it into a zero without
                saying which case it is. A suite of programs must fail to compile, and one of them tries to default a
                missing value with <code>unwrap_or(0)</code>. It fails because there's no such method.
            </Point>
            <Point title="Where it came from">
                One short-sale source is full of zeros that are zero only because the source was down, sitting right
                beside real zeros. Stored as plain numbers, you can't tell them apart.
            </Point>
            <Point title="Bugs that never compile">
                In one mutation run, 77% of the planted bugs didn't even compile, because the lake's types have no
                default value. The tests caught every one that did.
            </Point>
            <Point title="How far to trust a value">
                Each value is graded as recorded (seen in a source file), expected (inferred by a stated rule), or
                missing with a named cause. A person or an agent can tell from the value alone how far to trust it.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="asof" class="flex flex-col gap-5">
        <SubHead
            id="asof"
            eyebrow="2. Point-in-time data"
            heading="Every value knows when it became known"
            lead="Each value carries the time it became public. Instead of trusting every query to filter by date, the framework hands each computation a read-only view already cut to its as-of date, one output row at a time. A computation has no way to ask for the future."
        />
        <Points>
            <Point title="Research can't get it wrong">
                A research idea is just a function the framework calls once per row, with only the data known at that
                moment. It can't get the join or the date cut wrong, because it never does them.
            </Point>
            <Point title="What holds it">
                The look-ahead check builds a table twice from the same raw files, once from all of them and once from
                only the files fetched by an as-of date. Any row the first build knew by that date that the second lacks
                or holds differently fails the check. It passes on the full real data set.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="rebuild" class="flex flex-col gap-5">
        <SubHead
            id="rebuild"
            eyebrow="3. Reproducible builds"
            heading="Same inputs, same bytes, and history only grows"
            lead="A build's ID is a hash of its inputs and code. A rebuild from scratch is compared byte for byte with the build it replaces, and a new build that rewrites past rows without an explanation is refused."
        />
        <Points>
            <Point title="Proven after a production fix">
                After a production fix, I rebuilt from scratch and compared the result with the build before it. All of the
                nearly 570 million rows matched, with zero differences.
            </Point>
            <Point title="No byte may move">
                Performance changes are held to the same proof. Switching the memory allocator cut peak memory from 56
                GB to 35 GB, and every output chunk came out identical by checksum.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="refuse" class="flex flex-col gap-5">
        <SubHead
            id="refuse"
            eyebrow="4. Fail closed"
            heading="Data that fits no known format is refused"
            lead="Each source has a parser for each version of its file format. A file that fits none of them is refused, never coerced."
        />
        <Points>
            <Point title="Held until understood">
                About a fifth of the document files were held back until their layout was understood, instead of being
                parsed by guesswork.
            </Point>
            <Point title="The cost, named">
                Refusing trades availability for correctness. A refusal holds every job downstream of it, and the
                failures below include a night it did.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="proof" class="flex flex-col gap-5">
        <SubHead
            id="proof"
            eyebrow="5. An outside answer key"
            heading="Rebuilding a published benchmark from scratch"
            lead="The lake rebuilds Kenneth French's daily factor returns from its own tables, without the CRSP and Compustat data he uses, and sets them beside his. I treat the comparison as a sanity check, something to watch and explain."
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
            <Point title="A margin set in advance">
                The run is pinned, and the check fails if a correlation drops more than 0.01 below its pin. I set that
                margin before any number existed. A held-out period from October 2025 reports correlation only, never a
                return level, so nothing gets tuned toward it.
            </Point>
            <Point title="What it found">
                It caught a few dozen securities carrying market values a thousand times too large. Before the fix, the
                size factor's daily correlation was 0.737. After that fix and two related ones, it's 0.9795.
            </Point>
            <Point title="What it doesn't cover">
                Value, profitability and investment need book equity, which the lake doesn't build.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="fails" class="flex flex-col gap-5">
        <SubHead
            id="fails"
            eyebrow="How it fails"
            heading="Two failures, and what each one showed"
            lead="A design that refuses instead of guessing fails loudly. The first failure held a night's build, and the fix was proven to leave the output unchanged. The second failed silently and exposed a gap in the monitoring."
        />
        <Points>
            <Point title="A refused zip">
                The Federal Reserve shipped its exchange-rate package with the same four files in a different order. The
                lake read that as an unknown format, refused it, and held everything downstream for the night. The fix
                compares the files as a set, so an added, dropped or renamed file is still refused. Every ordering gives
                identical rows, and the step's output on the real file matched the old digest.
            </Point>
            <Point title="Six collectors went quiet">
                Six data collectors had stopped fetching while every check stayed green. The watchdog checked that each
                night's steps ran, and never that each source was fresh.
            </Point>
        </Points>
    </section>

    <Note>The lake is about 371,000 lines of Rust, about half of it tests.</Note>
</Technical>
