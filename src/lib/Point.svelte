<script lang="ts">
    import type { Snippet } from "svelte";

    let { title, children }: { title: string; children: Snippet } = $props();
</script>

<div class="flex flex-col gap-1.5">
    <h3 class="text-lg font-medium">{title}</h3>
    <p class="max-w-prose text-base text-muted">{@render children()}</p>
</div>
