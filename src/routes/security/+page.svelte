<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import Points from "$lib/Points.svelte";
    import Point from "$lib/Point.svelte";
</script>

<SectionHead section={sectionAt("/security")} />

<Points>
    <Point title="Credential broker (Rust)">
        An agent asks the broker for GitHub access and gets a token that expires within an hour. The app's private key
        never leaves the broker, and the broker has no "read a secret" operation. Nothing an agent can write changes
        what the broker does. Debug output is redacted, and secrets are never logged.
    </Point>
    <Point title="Designed so only a person grants access">
        In the next stage, agents can ask for wider access, but only the owner can grant it, and nothing an agent can
        reach can extend its own window. Today, the broker's app is kept off branch-protection bypass lists, so
        protected branches limit it like anyone else.
    </Point>
    <Point title="Two machines, separate roles">
        A workstation runs the dev containers and the editor. A second build machine stores no logins and only builds
        and runs tests. It reaches GitHub only through the broker. The production data folder is mounted read-only in
        dev.
    </Point>
    <Point title="Supply chain and code rules">
        The dev image's base is pinned to a fixed build tag, and Rust dependencies are locked, with the game pinning
        exact versions. The Rust workspaces forbid <code>unsafe</code> and deny unchecked unwraps, indexing and
        arithmetic. Custom C# analyzers and TypeScript lint rules enforce house rules, and each rule has its own tests.
    </Point>
</Points>
