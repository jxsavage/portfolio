<script lang="ts">
    import type { Snippet } from "svelte";

    let { lead, children }: { lead: string; children: Snippet } = $props();
</script>

<section aria-labelledby="technical" class="flex flex-col gap-10">
    <div class="flex flex-col gap-2 border-t-2 border-ink pt-4">
        <span class="eyebrow">For engineers</span>
        <h2 id="technical" class="text-2xl font-bold">Technical details</h2>
        <p class="max-w-prose text-muted">{lead}</p>
    </div>
    {@render children()}
</section>
