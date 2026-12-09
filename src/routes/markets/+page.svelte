<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import SubHead from "$lib/SubHead.svelte";
    import Diagram from "$lib/Diagram.svelte";
    import Points from "$lib/Points.svelte";
    import Point from "$lib/Point.svelte";
    import DataTable from "$lib/DataTable.svelte";
    import Note from "$lib/Note.svelte";
</script>

<SectionHead section={sectionAt("/markets")} />

<Diagram
    name="lake"
    caption="Data moves through four stages, and each stage's properties are held by checks that run the build twice and compare."
/>

<section aria-labelledby="judged" class="flex flex-col gap-5">
    <SubHead
        id="judged"
        eyebrow="The rule"
        heading="Judged against the files, never the SQL"
        lead="The lake replaces a dbt warehouse one table at a time, but agreement with the old SQL is not evidence. Attacks on the lake showed the SQL wrong in many places: dates known before they were public, measured zeros where nothing was observed, rows counted twice."
    />
    <Points>
        <Point title="A difference is a question">
            When the lake and the SQL disagree, the difference is explained by a finding of the lake's or a fault of
            the SQL's, with the source files that show it. It is never closed by making the lake reproduce the SQL.
        </Point>
        <Point title="The standard sets the question">
            Where an industry construct exists, such as total and delisting returns, permanent security and company
            identifiers, or a currency per reported figure, the lake builds that construct and follows its
            convention as far as the files support it. Thinner data is never a reason for a weaker definition.
        </Point>
        <Point title="Three states, not a guess">
            A value is measured, known to be absent, or not observed under a named cause. The types make those
            distinct, so a reader, person or agent, can tell from the value alone how far it can be trusted.
            Programs that would blur them must not compile, and tests prove they don't.
        </Point>
        <Point title="History only grows">
            Each build is compared with the current one, and rows that changed without an explanation are flagged up
            to a bound and refused past it. The past holds still unless a revision says why it moved.
        </Point>
    </Points>
</section>

<section aria-labelledby="sources" class="flex flex-col gap-5">
    <SubHead
        id="sources"
        eyebrow="Sources"
        heading="One crate per source, one adapter per era"
        lead="Each public source is its own crate, deleted with the source if the source goes away. A source's files change format over the years, so each era of a format gets its own adapter, pinned by what it yields."
    />
    <Points>
        <Point title="Regulatory filings">
            SEC submissions and their acceptance times, insider trades, fails-to-deliver, company facts, fund series
            and the full text of 8-K filings, chunked for search.
        </Point>
        <Point title="Market structure">
            FINRA short interest with its own settlement and publication calendar, Reg SHO threshold lists from
            each exchange, the OTC daily list, and an exchange's symbol directory.
        </Point>
        <Point title="Prices and rates">
            Daily bars and corporate actions, Treasury bill rates and the par yield curve, and the published academic
            factor files the lake checks itself against.
        </Point>
        <Point title="Context">
            News feeds, public attention measures, clinical trials and drug labels, and policy uncertainty: the
            conditions research reads beside prices.
        </Point>
    </Points>
</section>

<DataTable label="Properties of the lake and how each is held">
    <thead><tr><th>Property</th><th>How it is held</th></tr></thead>
    <tbody>
        <tr>
            <td>Same inputs, same bytes</td>
            <td
                >A build's ID is a hash of its inputs and code. <code>lake same</code> rebuilds from nothing and
                compares byte for byte.</td
            >
        </tr>
        <tr>
            <td>No look-ahead</td>
            <td
                >Every value carries the time it became known. The check builds a table twice from the same landed
                files: once from everything, once from only what was fetched by a cut T. Any row the first build knew
                by T that the second lacks or holds differently fails it.</td
            >
        </tr>
        <tr>
            <td>Agreement with published research</td>
            <td
                >The lake rebuilds the published academic factors from raw data. Its first run agreed only 0.68 on
                size and 0.53 on reversal. That gap exposed real bugs, including company values off by a factor of a
                thousand and a wrong formation rule. After the fixes, daily correlation is market 0.997, size 0.98,
                momentum 0.986 and reversal 0.987, on the research sample. The check fails if agreement drops more
                than 0.01, a margin set before the lake's first run.</td
            >
        </tr>
        <tr>
            <td>Types do the checking</td>
            <td
                >Compile-fail tests prove that wrong uses don't compile. A fence test reads the crate graph and
                refuses a transform that reaches storage internals, the engine or the archive.</td
            >
        </tr>
        <tr>
            <td>Every promise read</td>
            <td>Every field a collector promises is either read by a transform or declared unread, by a test.</td>
        </tr>
        <tr>
            <td>Tests that matter</td>
            <td
                >Mutation testing at module boundaries keeps tests that catch real changes and deletes guards for
                states that can't happen.</td
            >
        </tr>
        <tr>
            <td>Failures by role</td>
            <td
                >Every input is tagged by what it does: decides, informs, or unread. A bad input that a decision
                reads stops the run. A bad input that only informs is flagged, and the run goes on.</td
            >
        </tr>
    </tbody>
</DataTable>

<Note>
    Scale: about 55 crates and 371,000 lines of Rust. Filing search holds over 30 million chunks of 8-K filings
    behind a single search door, <code>search(query, as_of, universe)</code>, which returns only what was public on
    the <code>as_of</code> date. Cutover from the SQL warehouse rests on evidence, not on a date.
</Note>
