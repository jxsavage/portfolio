<script lang="ts">
    import type { Snippet } from "svelte";

    let { label, children }: { label: string; children: Snippet } = $props();
</script>

<div class="rounded-md border border-rule bg-panel" role="region" aria-label={label}>
    <table class="data-table">{@render children()}</table>
</div>
