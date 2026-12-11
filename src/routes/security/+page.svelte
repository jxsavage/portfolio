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
    import DataTable from "$lib/DataTable.svelte";

    const facts = [
        { value: "0", label: "long-lived secrets in the agents' containers" },
        { value: "1 hour", label: "the longest a broker token lasts; the key behind it never leaves the broker" },
        { value: "Hardware key", label: "a fresh touch on it required for every critical change" },
    ];
</script>

<SectionHead section={sectionAt("/security")} />

<Summary>
    <p>
        AI agents run shell commands for hours with nobody watching. You can tell an agent in its prompt to be
        careful, but text in a session can be wrong, and it can come from something other than me. So I put the
        safety in the architecture. I assume any agent can make a mistake, and the setup makes sure a mistake stays
        small.
    </p>
    <p>
        At the center is a small credential broker, a single Rust program. An agent asks it for a named operation, like
        access to one repository, and gets back a token that expires within an hour. The key behind that token never
        leaves the broker, and the broker has no way to hand out a secret.
    </p>
    <p>
        Around it are tiers of trust: the agents, my own desktop account, and a separate admin account that is the only
        one allowed to administer the infrastructure. A message can ask for something, but it can't grant authority.
        Anything critical needs a fresh touch on a hardware key, and every change that crosses a trust boundary waits
        for a security review.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical lead="The approach first, then the three decisions it rests on, then the configuration and supply chain underneath.">
    <Diagram
        name="broker"
        caption="Agents get one-hour tokens scoped to day-to-day work. Admin work on GitHub I do by hand, with my own login."
    />

    <section aria-labelledby="architecture" class="flex flex-col gap-5">
        <SubHead
            id="architecture"
            eyebrow="The approach"
            heading="Safe agents are an architecture problem"
            lead="What I'm guarding against is a confused agent, or anything that gets into its session. Either one should find nothing easy to take and no way to widen its own access. Every control below is a boundary that holds no matter what the agent was told."
        />
        <Points>
            <Point title="Why not rules in the prompt">
                An instruction not to touch credentials only holds while the agent follows it, and any page or message
                the agent reads can carry instructions of its own. A boundary holds either way, so instructions are the
                last line of defense.
            </Point>
            <Point title="Containment">
                Agents run in a dev container. Heavy toolchains live in separate toolbox containers that agents reach
                over SSH, each with its own key and no port forwarding.
            </Point>
            <Point title="Least privilege">
                The broker's GitHub App isn't on the bypass list for its own repository's rules, so protected branches
                limit it like anyone else. Its token can't even read the branch protection it works under.
            </Point>
            <Point title="Untrusted input">
                Messages between agents and the admin agent arrive framed as untrusted requests, with anything outside
                printable ASCII escaped, so a message can't pass itself off as instructions or slip control characters
                into a session.
            </Point>
            <Point title="An audit trail">
                When an agent clicks or types in a signed-in browser tab, it writes an audit line for every action,
                naming the page, the element and the caller. The typed text is never logged, and a test makes sure of
                that.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="broker" class="flex flex-col gap-5">
        <SubHead
            id="broker"
            eyebrow="Decision 1"
            heading="A credential per operation, from a broker"
            lead="Agents name an operation and get back something scoped and short-lived. The broker never hands out a secret, and a caller never chooses where a request goes, because either one would give the vault's power to anything that can reach the broker."
        />
        <Points>
            <Point title="What I ruled out">
                Secrets in the agents' environment, where any confused session could read them. And a general proxy for
                every API key, which would put more code into the one service that has to stay small, and stop
                unrelated work whenever it was down.
            </Point>
            <Point title="The guarantee">
                A GitHub token lasts an hour and covers only day-to-day work: code, pull requests, issues, checks and
                merging. The App key that mints it never leaves the broker. Long-running work just gets a series of
                short tokens.
            </Point>
            <Point title="Callers can't be told apart">
                The broker can't tell which program is asking, so it decides by what each operation can do. Nothing it
                offers is dangerous in the wrong hands for more than an hour.
            </Point>
            <Point title="How it fails">
                If the broker is down, agents lose GitHub access. There's no stored login to fall back to, because I
                removed it. The broker only calls GitHub over HTTPS, and the test-only override for that is compiled
                out of the release binary.
            </Point>
            <Point title="Out of the agents' reach">
                The broker is one static Rust binary in an otherwise empty container. Agents reach it over an encrypted
                connection that trusts only my own certificate authority. Nothing an agent writes can change what the
                running broker does, because installing a new version is a separate step that needs a hardware-key
                touch.
            </Point>
            <Point title="Tested before it held anything">
                Mutation testing found gaps in the broker's own tests, around token reuse, the signing token's lifetime
                and git's credential calls. I closed them before the first install.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="tiers" class="flex flex-col gap-5">
        <SubHead
            id="tiers"
            eyebrow="Decision 2"
            heading="Tiers of trust, where a message is a claim"
            lead="Authority comes from a tier and a hardware key, never from text. Anything in a session could have been typed by something other than me, so a message on its own is never permission."
        />
        <Diagram
            name="layers"
            caption="Three tiers on the workstation, a hardware key in front of the admin tier, and each service on its own network segment behind the firewall."
        />
        <Points>
            <Point title="Agents">
                The least trusted tier. Agents run in containers and reach GitHub only through the broker.
            </Point>
            <Point title="My desktop account">
                It runs the editor and the browser, and on purpose it isn't trusted with infrastructure either.
            </Point>
            <Point title="A separate admin account">
                A second Claude session, the admin agent, runs here, and it's the only thing that administers the
                firewall and the service containers. No agent or container can reach it or write to its code, and it
                only runs code from its own clones, which move forward once it has reviewed them.
            </Point>
            <Point title="A touch for anything critical">
                Changing authentication, sudo, the firewall or SSH access, reading the secret vault, destroying data or
                publishing anything outside all need a fresh touch on a hardware key. The admin agent says what the
                touch approves. No touch, no action, and it never retries or works around a failure.
            </Point>
            <Point title="Held when it mattered">
                An agent once relayed "the owner approved" for a change to a host security setting. The admin agent held
                the change until I confirmed it myself, because a relayed approval is only a claim.
            </Point>
            <Point title="A segment per service">
                A separate machine runs the firewall and every service, each in its own small container on its own
                network segment. The firewall allows only the traffic each one needs, and home devices sit on a network
                of their own.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="review" class="flex flex-col gap-5">
        <SubHead
            id="review"
            eyebrow="Decision 3"
            heading="What the security review refused"
            lead="Any pull request that touches containers, networking, credentials, or code running as root on a device waits for the admin agent's security review. Everything else merges through the normal checks. The review asks what crosses a trust boundary, and these are some of the changes it refused or sent back."
        />
        <DataTable label="What review refused or changed">
            <thead><tr><th>Request</th><th>What review found</th><th>What shipped</th></tr></thead>
            <tbody>
                <tr>
                    <td>A kernel permission for a profiler</td>
                    <td>Root in the agents' container could then sample every process on the host, the password manager included</td>
                    <td>Docker's default system-call filter plus exactly one call, checked rule by rule against the upstream file</td>
                </tr>
                <tr>
                    <td>Click and type in signed-in browser tabs</td>
                    <td>No record of what an agent did on a signed-in site</td>
                    <td>An audit line per action before merge, with typed text never logged</td>
                </tr>
            </tbody>
        </DataTable>
    </section>

    <section aria-labelledby="config" class="flex flex-col gap-5">
        <SubHead
            id="config"
            eyebrow="Underneath"
            heading="Configuration and supply chain"
            lead="I keep the machines' configuration as code and pin everything that goes into an image."
        />
        <Points>
            <Point title="Configuration as code">
                The live configuration of every machine is captured in a private repository. A drift check compares the
                live files with it, and a change is committed only after its diff has been read. Secrets never go in,
                with a pre-commit hook as the backstop.
            </Point>
            <Point title="Separate roles for the machines">
                The build server stores no logins. It only builds and runs tests, and reaches GitHub through the broker
                like everything else.
            </Point>
            <Point title="Pinned downloads">
                Any tool added to the dev image is pinned to an exact version and checked against its publisher's hash
                before it runs.
            </Point>
            <Point title="Code rules a compiler enforces">
                The Rust workspaces forbid <code>unsafe</code>, and the compiler rejects code that could crash on bad
                input or silently overflow a number. Every secret type prints as redacted, and secrets are never logged.
            </Point>
            <Point title="Dependencies as attack surface">
                The dev image's base is pinned to a fixed build tag and every Rust dependency is locked. The broker has
                five dependencies, each added in its own commit with its reason.
            </Point>
        </Points>
    </section>
</Technical>
