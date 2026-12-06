<script lang="ts"></script>

<div
    class="pipeline overflow-x-auto rounded-md border border-rule bg-panel p-4"
    role="img"
    aria-label="Pipeline: the coordinator launches lanes; each lane runs its fast tests; the door merges green lanes into next; heavy tests and attack rounds run on next; green work is promoted to main."
>
    <svg viewBox="0 0 760 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
            <marker
                id="pipeline-arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
            >
                <path class="head" d="M0,0 L10,5 L0,10 z" />
            </marker>
        </defs>
        <rect class="box" x="10" y="45" width="120" height="56" rx="6" />
        <text x="70" y="70" text-anchor="middle">Coordinator</text>
        <text class="sub" x="70" y="88" text-anchor="middle">plans, briefs</text>
        <rect class="box" x="170" y="10" width="130" height="40" rx="6" /><text x="235" y="35" text-anchor="middle"
            >Lane A</text
        >
        <rect class="box" x="170" y="55" width="130" height="40" rx="6" /><text x="235" y="80" text-anchor="middle"
            >Lane B</text
        >
        <rect class="box" x="170" y="100" width="130" height="40" rx="6" /><text x="235" y="125" text-anchor="middle"
            >Lane C</text
        >
        <rect class="box" x="340" y="45" width="120" height="56" rx="6" />
        <text x="400" y="70" text-anchor="middle">Merge door</text>
        <text class="sub" x="400" y="88" text-anchor="middle">tested head only</text>
        <rect class="box" x="500" y="45" width="120" height="56" rx="6" />
        <text x="560" y="70" text-anchor="middle">next</text>
        <text class="sub" x="560" y="88" text-anchor="middle">heavy + attacks</text>
        <rect class="box" x="660" y="45" width="90" height="56" rx="6" />
        <text x="705" y="77" text-anchor="middle">main</text>
        <path class="line" d="M130,73 L170,30" marker-end="url(#pipeline-arrow)" />
        <path class="line" d="M130,73 L170,75" marker-end="url(#pipeline-arrow)" />
        <path class="line" d="M130,73 L170,120" marker-end="url(#pipeline-arrow)" />
        <path class="line" d="M300,30 L340,68" marker-end="url(#pipeline-arrow)" />
        <path class="line" d="M300,75 L340,73" marker-end="url(#pipeline-arrow)" />
        <path class="line" d="M300,120 L340,78" marker-end="url(#pipeline-arrow)" />
        <path class="line" d="M460,73 L500,73" marker-end="url(#pipeline-arrow)" />
        <path class="line" d="M620,73 L660,73" marker-end="url(#pipeline-arrow)" />
    </svg>
</div>

<style>
    /* Below this width the labels shrink past reading size, so the box scrolls instead. */
    svg {
        display: block;
        min-width: 640px;
        width: 100%;
        height: auto;
    }
    text {
        font-family: var(--font-mono);
        font-size: 12px;
        fill: var(--color-ink);
    }
    .sub {
        fill: var(--color-muted);
        font-size: 11px;
    }
    .box {
        fill: var(--color-accent-soft);
        stroke: var(--color-accent);
        stroke-width: 1.2;
    }
    .line {
        stroke: var(--color-muted);
        stroke-width: 1.2;
        fill: none;
    }
    .head {
        fill: var(--color-muted);
    }
</style>
