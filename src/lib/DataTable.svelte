<script lang="ts">
    import type { Snippet } from "svelte";

    let { label, children }: { label: string; children: Snippet } = $props();
</script>

<!-- The tabindex lets a keyboard user scroll a table wider than a phone screen, so the a11y rule
     against it on a non-interactive element does not apply here. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
    class="overflow-x-auto rounded-md border border-rule bg-panel"
    role="region"
    aria-label={label}
    tabindex="0"
>
    <table class="data-table">{@render children()}</table>
</div>
