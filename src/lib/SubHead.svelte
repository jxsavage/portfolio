<script lang="ts">
    let { eyebrow, heading, id, lead }: { eyebrow: string; heading: string; id: string; lead: string } =
        $props();
</script>

<div class="flex flex-col gap-2 border-t-2 border-ink pt-4">
    <span class="eyebrow">{eyebrow}</span>
    <h2 {id} class="text-2xl font-bold">{heading}</h2>
    <p class="max-w-prose">{lead}</p>
</div>
