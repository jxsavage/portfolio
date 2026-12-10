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
        { value: "1 hour", label: "the most a GitHub token from the broker is worth; the key behind it never leaves" },
        { value: "Never", label: "is a relayed approval enough: a critical change needs a fresh hardware-key touch" },
        { value: "403", label: "what GitHub answers when the broker's token tries to read the branch rules it works under" },
    ];
</script>

<SectionHead section={sectionAt("/security")} />

<Summary>
    <p>
        AI agents run shell commands for hours with nobody watching. A prompt can ask an agent to be careful, but
        text in a session can be wrong, and it can be written by something other than me. So the safety lives in
        the architecture. The setup assumes any agent can make a mistake, and makes sure a mistake stays small.
    </p>
    <p>
        The core is a small credential broker, a single Rust program. An agent asks it for a named operation, such
        as access to one repository, and gets back a token that expires within an hour. The key behind the token
        never leaves the broker, and there is no call that hands out a secret.
    </p>
    <p>
        Around it are tiers of trust: the agents, my own desktop account, and a separate admin account that alone
        administers the infrastructure. A message can ask for something, but it can never grant authority. Anything
        critical needs a fresh touch on a hardware key. Every change that crosses a trust boundary waits for a
        security review, and the reviews are judged by what they refused.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="The approach, then the three decisions that carry it: a broker per operation, tiers where a message carries no authority, and a review gate on every trust boundary. Then the configuration and supply chain underneath."
>
    <Diagram
        name="broker"
        caption="Agents get one-hour tokens scoped to day-to-day work. Admin work on GitHub stays manual, behind the owner's own login, until the broker's locked tier is built."
    />

    <section aria-labelledby="architecture" class="flex flex-col gap-5">
        <SubHead
            id="architecture"
            eyebrow="The approach"
            heading="Safe agents are an architecture problem"
            lead="The threat model is stated plainly: a confused agent, or anything that reaches its session, should find nothing easy to take and no way to widen its own access. It is not a defence against a targeted attacker. Every control below is a boundary that holds whatever the agent was told."
        />
        <Points>
            <Point title="Rejected: rules in the prompt">
                An instruction not to touch credentials holds only while the agent follows it, and a page or a
                message the agent reads can carry instructions of its own. A boundary holds either way, so the
                instructions are the last line, never the first.
            </Point>
            <Point title="Containment">
                Agents run in a dev container and in separate toolbox containers for heavy toolchains, which they
                reach over SSH, each with its own key and no port forwarding.
            </Point>
            <Point title="Least privilege">
                The broker's GitHub App is kept off the bypass list of the broker's own repository rules, so a
                protected branch limits it like anyone else. Its token cannot even read branch protection or the
                organisation's rules: GitHub answers 403.
            </Point>
            <Point title="Untrusted input">
                Messages between agents and the admin are framed as untrusted requests, with everything outside
                printable ASCII escaped, so a message cannot pass as instructions or smuggle control characters into a
                session.
            </Point>
            <Point title="An audit trail">
                An agent that clicks or types in a signed-in browser tab writes an audit line for every action,
                naming the page, the element and the caller. The typed text is never logged, and a test pins that.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="broker" class="flex flex-col gap-5">
        <SubHead
            id="broker"
            eyebrow="Decision 1"
            heading="A credential per operation, from a broker"
            lead="Agents name an operation and get a scoped, short-lived result. The broker never hands out a secret, and a caller never chooses where a request goes, because either would move the vault's power to the broker's socket."
        />
        <Points>
            <Point title="Rejected">
                Secrets in the agents' environment, which any confused session could read. And a general proxy for
                every API key, which would put more code in the one service that must stay small, and stop unrelated
                work whenever it was down.
            </Point>
            <Point title="The guarantee">
                A GitHub token lives an hour and carries only day-to-day scope: code, pull requests, issues, checks and
                merging. The App key that mints it never leaves the broker. A long window of access is a series of
                short tokens, never one long-lived token.
            </Point>
            <Point title="Callers can't be told apart">
                The broker cannot tell which program is asking, so it decides by what each operation can do, not by
                who asks. Nothing it offers is dangerous in the wrong hands for more than an hour.
            </Point>
            <Point title="How it fails">
                If the broker is down, agents lose GitHub access. Nothing falls back to a stored login, because that
                login was removed. The broker refuses to call GitHub over anything but HTTPS, and the test-only
                override for that is compiled out of the release binary.
            </Point>
            <Point title="Out of the agents' reach">
                The broker is one static Rust binary in an otherwise empty container. Agents reach it over an
                encrypted connection that trusts only my own certificate authority. Nothing an agent can write changes
                what the running broker does: installing it is a separate step that needs a hardware-key touch.
            </Point>
            <Point title="Tested before it held anything">
                Mutation testing found gaps in the broker's own tests: the token reuse window, the signing token's
                lifetime and git's store and erase calls. They were closed before the first install.
            </Point>
            <Point title="Admin work, for now">
                Settings, rulesets, workflow files and secrets belong to a locked tier that will need an unlock with a
                hardware key. It is designed and not yet built, so that work is done by hand with my own login.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="tiers" class="flex flex-col gap-5">
        <SubHead
            id="tiers"
            eyebrow="Decision 2"
            heading="Tiers of trust, where a message is a claim"
            lead="Authority comes from a tier and a hardware key, never from text. Text in a session can be typed by something other than me, so a message is never permission on its own."
        />
        <Diagram
            name="layers"
            caption="Three tiers on the workstation, a hardware key in front of the admin tier, and each service on its own network segment behind the firewall."
        />
        <Points>
            <Point title="Agents">
                The agents run in containers and reach GitHub only through the broker. They are the least trusted
                tier.
            </Point>
            <Point title="My desktop account">
                It runs the editor and the browser, and is deliberately not trusted with infrastructure either.
            </Point>
            <Point title="A separate admin account">
                A second Claude session, the admin agent, runs here. Only it administers the firewall and the service
                containers. No agent or container can reach it or write to the code it runs, and it
                runs only code from its own clones, which advance when it reviews them.
            </Point>
            <Point title="A touch for anything critical">
                Changing authentication, sudo, the firewall or SSH access, reading the secret vault, destroying data
                or publishing outside needs a fresh touch on a hardware key. The admin agent says what the touch
                approves. No touch, no action, and it never retries or works around a failure.
            </Point>
            <Point title="Held when it mattered">
                An agent relayed "the owner approved" for a change to a host security setting. The admin agent held
                the change until I confirmed it directly: an approval relayed over the message queue is a claim.
            </Point>
            <Point title="A segment per service">
                A separate machine runs the firewall and every service, each in its own small container on its own
                network segment. The firewall allows only the flows each one needs, and home devices sit on a network
                of their own.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="review" class="flex flex-col gap-5">
        <SubHead
            id="review"
            eyebrow="Decision 3"
            heading="What the security review refused"
            lead="A pull request that touches containers, networking, credentials, or code that runs as root on a device waits for the admin agent's security review. Everything else merges through the team's own checks. The review asks what crosses a trust boundary, and the record that matters is what it sent back."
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
                    <td>An audit line per action before merge; typed text never logged</td>
                </tr>
                <tr>
                    <td>A host setting "the owner approved"</td>
                    <td>The approval was relayed by an agent</td>
                    <td>Held until I confirmed it directly</td>
                </tr>
                <tr>
                    <td>A diagram exporter in the agents' image</td>
                    <td>Its hash checked against the publisher's digest</td>
                    <td>Moved out of the agents' image into a toolbox</td>
                </tr>
            </tbody>
        </DataTable>
    </section>

    <section aria-labelledby="config" class="flex flex-col gap-5">
        <SubHead
            id="config"
            eyebrow="Underneath"
            heading="Configuration and supply chain"
            lead="The machines' configuration is kept as code, and what goes into an image is pinned."
        />
        <Points>
            <Point title="Configuration as code">
                The live configuration of the machines is captured in a private repository. A drift check compares
                the live files with it, and a change is committed only after its diff has been read. Secrets never
                enter it, with a pre-commit hook as the backstop.
            </Point>
            <Point title="Separate roles for the machines">
                The build server stores no logins and only builds and runs tests, reaching GitHub through the broker
                like everything else.
            </Point>
            <Point title="Pinned downloads">
                A tool added to the dev image is pinned to an exact version and checked against its publisher's hash
                before it runs. Nine older downloads predate that rule and are not hash-checked yet.
            </Point>
            <Point title="Code rules a compiler enforces">
                The Rust workspaces forbid <code>unsafe</code>, and the compiler rejects code that could crash on bad
                input or silently overflow a number. Every secret type prints as redacted, and secrets are never
                logged.
            </Point>
            <Point title="Dependencies as attack surface">
                The dev image's base is pinned to a fixed build tag and every Rust dependency is locked. Each of the
                broker's five dependencies came in its own commit with its stated reason.
            </Point>
        </Points>
    </section>
</Technical>
