<script lang="ts">
    import type { Snippet } from "svelte";

    let { title, children }: { title: string; children: Snippet } = $props();
</script>

<div class="point">
    <h3 class="self-end text-lg font-medium">{title}</h3>
    <p class="max-w-prose text-base text-muted">{@render children()}</p>
</div>
