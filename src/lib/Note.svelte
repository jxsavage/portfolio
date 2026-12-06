<script lang="ts">
    import type { Snippet } from "svelte";

    let { children }: { children: Snippet } = $props();
</script>

<p class="max-w-prose text-sm text-muted">{@render children()}</p>
