<script lang="ts">
    let { facts }: { facts: readonly { readonly value: string; readonly label: string }[] } = $props();
</script>

<ul class="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Key numbers">
    {#each facts as fact (fact.label)}
        <li class="flex flex-col gap-1 rounded-md border border-rule bg-panel p-3">
            <span class="font-display text-xl font-bold text-ink">{fact.value}</span>
            <span class="text-sm text-muted">{fact.label}</span>
        </li>
    {/each}
</ul>
