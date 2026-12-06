<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import DataTable from "$lib/DataTable.svelte";
    import Note from "$lib/Note.svelte";
</script>

<SectionHead section={sectionAt("/markets")} />

<div class="flex flex-col gap-5">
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
                    >Every value carries the time it became known. A dedicated test suite fails any stage that reads
                    data from after its date.</td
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
                    refuses forbidden dependencies.</td
                >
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
        Scale: about 50 crates and 371,000 lines of Rust. Filing search holds over 30 million chunks of SEC 8-K filings
        behind a single search door, <code>search(query, as_of, universe)</code>, which returns only what was public on
        the <code>as_of</code> date.
    </Note>
</div>
