<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import Summary from "$lib/Summary.svelte";
    import KeyFacts from "$lib/KeyFacts.svelte";
    import Technical from "$lib/Technical.svelte";
    import SubHead from "$lib/SubHead.svelte";
    import Diagram from "$lib/Diagram.svelte";
    import Points from "$lib/Points.svelte";
    import Point from "$lib/Point.svelte";
    import Note from "$lib/Note.svelte";

    const facts = [
        { value: "0", label: "long-lived secrets in the agents' containers" },
        { value: "1 hour", label: "lifetime of a token an agent receives" },
        { value: "8 hours", label: "longest unlock window the design allows" },
        { value: "1", label: "static binary holding the keys" },
    ];
</script>

<SectionHead section={sectionAt("/security")} />

<Summary>
    <p>
        AI agents run shell commands for hours with nobody watching. If they held real credentials, one confused agent, or anything that reached its session, could take them or widen its own access.
    </p>
    <p>
        So the agents hold no secrets at all. A small credential broker, a single Rust program, holds them. Agents ask it for a named operation, such as access to one repository, and get back a token that expires within an hour; the key behind it never leaves the broker. Riskier operations are designed to stay locked until I unlock them with a hardware key, for a capped window.
    </p>
    <p>
        Every agent's GitHub access on this platform goes through the broker today, including the access that published this site.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="The threat model, the broker's design and its two tiers, and the platform around it."
>

<Diagram
    name="broker"
    caption="Agents hold no secrets. They ask the broker for a named operation and get a short-lived, scoped token; the key behind it never leaves."
/>

<section aria-labelledby="threat" class="flex flex-col gap-5">
    <SubHead
        id="threat"
        eyebrow="The threat model"
        heading="An unattended session leaves nothing easy to take"
        lead="Agents run shell commands for hours without a person watching. The goal is not to stop a targeted attacker; it is that a confused agent, or anything that reaches its session, finds no long-lived secret to take and no way to widen its own access."
    />
    <Points>
        <Point title="Callers can't be told apart">
            The dev container's user and the host's user share one numeric ID, so the broker cannot trust who is
            asking. It protects each operation by its tier instead: what an operation can do decides who may run it,
            not which process sent the request.
        </Point>
        <Point title="No read-a-secret operation">
            The broker has no general "give me the secret" call. If it did, the power of the password vault would
            simply move to the broker's socket. Agents ask for a named operation, such as a GitHub token for one
            repository, and get the result, never the key behind it.
        </Point>
        <Point title="Short lifetimes only">
            A long window of access is a series of short tokens, never one long-lived token. GitHub tokens live for
            an hour. Where a token cannot be recalled, its short life is the accepted bound.
        </Point>
        <Point title="Nothing an agent writes changes the broker">
            The broker's repository is worked on by agents like any other, but installing it is a separate step that
            needs a person's hardware-key tap. No agent can deploy it, and nothing an agent can reach can change what
            the running broker does.
        </Point>
    </Points>
</section>

<section aria-labelledby="design" class="flex flex-col gap-5">
    <SubHead
        id="design"
        eyebrow="The design"
        heading="One static binary with two tiers"
        lead="The broker is a single statically linked Rust binary in an empty container. It must also run unchanged in Docker on another machine, or in a cloud container."
    />
    <Points>
        <Point title="The always-on tier">
            Narrow and meant for unattended work: code, pull requests, issues, and merging through the lane process.
            It renews without a tap. Tokens from it reach the caller, because an empty container has no git: the
            caller pushes with a scoped one-hour token while the GitHub App's key stays in the broker.
        </Point>
        <Point title="The locked tier">
            Repository settings, rulesets, workflow files, secrets, access changes and anything that can destroy a
            repository. It is designed to open only when I unlock it over SSH with a hardware key, for a named scope
            and a set time capped at eight hours, and then lock itself again. Agents can ask for it; only I can
            grant it. Until it is built, that work stays with me in a browser.
        </Point>
        <Point title="Transport">
            TLS 1.3 with a private certificate authority as the client's only root, which is the pin. There is no
            caller authentication beyond that: the network limits who can connect, and the token's scope limits what
            they get.
        </Point>
        <Point title="Built in stages">
            GitHub first, then the password vault, then the cloud provider. Until a stage exists, the work it would
            cover is done by me, not by widening what agents hold in the meantime.
        </Point>
    </Points>
</section>

<section aria-labelledby="platform" class="flex flex-col gap-5">
    <SubHead
        id="platform"
        eyebrow="The platform around it"
        heading="Separate roles, pinned inputs, strict code"
        lead="The broker is the sharpest edge; the rest of the platform is built so that a mistake stays small."
    />
    <Points>
        <Point title="Two machines, separate roles">
            The workstation runs the dev containers and the editor. The build server stores no logins and only
            builds and runs tests; it reaches GitHub through the broker like everything else. Production data is
            mounted read-only in development.
        </Point>
        <Point title="Branch protection binds the agents too">
            The broker's GitHub App is kept off every bypass list, so protected branches limit it like anyone else.
            Merges go through each repo's door script, and a hook refuses a merge made any other way.
        </Point>
        <Point title="Supply chain">
            The dev image's base is pinned to a fixed build tag. Every Rust dependency is locked, the game pins exact
            versions, and the broker treats each new crate as attack surface: it needs a stated reason, a pinned
            version and a commit of its own. A tool installed by hand is pinned to an exact release and checked
            against its publisher's hash before it runs.
        </Point>
        <Point title="Code rules a compiler enforces">
            The Rust workspaces forbid <code>unsafe</code> and deny unchecked unwraps, indexing, arithmetic and
            silent conversions. Every secret type has a redacting debug format, and secrets are never logged. Custom
            C# analyzers and TypeScript lint rules hold house rules, and each rule has its own tests.
        </Point>
    </Points>
</section>

<Note>
    Stage one, the GitHub always-on tier, is what runs today; every agent's git and GitHub access goes through it,
    including the access this site was published with.
</Note>
</Technical>
