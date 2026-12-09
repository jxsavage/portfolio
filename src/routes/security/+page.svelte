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

    const facts = [
        { value: "0", label: "long-lived secrets in the agents' containers" },
        { value: "1 hour", label: "lifetime of a token an agent receives" },
        { value: "1 touch", label: "of a hardware key before any critical change" },
        { value: "2", label: "hardware keys registered for every key operation" },
    ];
</script>

<SectionHead section={sectionAt("/security")} />

<Summary>
    <p>
        AI agents run shell commands for hours with nobody watching. If they held real credentials, one confused
        agent, or anything that reached its session, could take them or widen its own access. So the setup assumes
        any agent can make a mistake, and makes sure a mistake stays small.
    </p>
    <p>
        The sharpest edge is a small credential broker, a single Rust program. Agents hold no secrets: they ask the
        broker for a named operation, such as access to one repository, and get back a token that expires within an
        hour, while the key behind it never leaves the broker.
    </p>
    <p>
        Around it are layers. The workstation keeps three tiers of trust apart: the agents, my own desktop account,
        and a separate admin account that alone can administer the infrastructure. Anything critical needs a fresh touch
        on a hardware security key. A firewall and hypervisor put every service on its own isolated network
        segment, and changes to containers, networking or credentials get a security review before they merge.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="The broker and how privileged work is done today, then the layers around it: the workstation's tiers, the hardware key, the network, the message bus, the review lane, and configuration as code."
>
    <Diagram
        name="broker"
        caption="Agents get short-lived, narrowly scoped tokens from the broker. Privileged GitHub work goes through the admin session, behind the owner's hardware keys."
    />

    <section aria-labelledby="threat" class="flex flex-col gap-5">
        <SubHead
            id="threat"
            eyebrow="The broker"
            heading="An unattended session leaves nothing easy to take"
            lead="The goal is not to stop a targeted attacker; it is that a confused agent, or anything that reaches its session, finds no long-lived secret to take and no way to widen its own access."
        />
        <Points>
            <Point title="Callers can't be told apart">
                The dev container's user and the host's user share one numeric ID, so the broker cannot trust who is
                asking. It protects each operation by what that operation can do, not by which process sent the
                request.
            </Point>
            <Point title="No read-a-secret operation">
                The broker has no general "give me the secret" call; if it did, the power of the password vault would
                simply move to its socket. Agents ask for a named operation and get the result, never the key behind
                it.
            </Point>
            <Point title="Short lifetimes only">
                A long window of access is a series of short tokens, never one long-lived token. GitHub tokens live
                for an hour, scoped to code, pull requests and issues, for both the organisation and my personal
                account, the one this site is published from.
            </Point>
            <Point title="One static binary">
                The broker is a single statically linked Rust binary in an otherwise empty container, reached over TLS
                1.3 with a private certificate authority as the client's only root. Nothing an agent can write changes
                what the running broker does: installing it is a separate step that needs a hardware-key touch, and no
                agent can deploy it.
            </Point>
            <Point title="Privileged work, today">
                Repository settings, rulesets, workflow files and secrets use an admin token kept in a small vault
                sealed to the hardware keys. Reaching it takes my PIN and a touch to log in, then another touch to
                unseal it, and only the admin session uses it, only when I ask.
            </Point>
            <Point title="Branch protection binds agents too">
                The broker's GitHub App is kept off every bypass list, so protected branches limit it like anyone
                else, and merges go through each repo's door script.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="layers" class="flex flex-col gap-5">
        <SubHead
            id="layers"
            eyebrow="Layers"
            heading="One boundary among several"
            lead="The broker is the sharpest edge, but it is one layer. Each layer assumes the one inside it can fail."
        />
        <Diagram
            name="layers"
            caption="Three tiers of trust on the workstation, a hardware key in front of the admin tier, and every service on its own segment behind the firewall."
        />
        <Points>
            <Point title="Agents">
                The agents run in a dev container and in toolbox containers. They hold no secrets and reach GitHub
                only through the broker.
            </Point>
            <Point title="My desktop account">
                It runs the editor, the browser and games, and is deliberately not trusted with infrastructure either.
                Its shell startup files are owned by root and marked immutable, so nothing running as that user,
                including an agent that escaped its container, can plant a command in them.
            </Point>
            <Point title="A separate admin account">
                A second Claude session, the admin agent, runs here. Only it can administer the router, the
                hypervisor, the service containers and the hardware-key vault. No agent, container or GitHub account can reach it
                or write to the code it runs, and it runs only code from its own clones, which advance when it reviews
                them.
            </Point>
            <Point title="A touch for anything critical">
                Text in a session can be typed by something other than me, so a message is never permission on its
                own. Changing authentication, sudo, the firewall or SSH access, reading the secret vault, destroying
                data or publishing outside needs a fresh touch on a hardware key first. The admin agent says what the
                touch approves; no touch, no action, and it never retries or works around a failure.
            </Point>
            <Point title="Two keys, no standing sudo">
                Two hardware keys are registered for every key operation (SSH, login and the vault), so either one
                unlocks and losing one locks nothing out. Logging in to the hypervisor and the router takes a hardware
                key, and elevated rights on the workstation come from a timed grant, not a standing sudo.
            </Point>
            <Point title="A firewall in front of everything">
                A small dedicated machine runs Proxmox, with OPNsense as the router and firewall over two internet
                connections. Each service runs in its own small container on its own isolated segment, and the
                firewall allows only the flows it needs: the broker, the message bus, an egress proxy for the agents'
                web research, a file drop for devices, home automation and a daily vulnerability scanner. Smart-home
                devices, tablets and a 3D printer sit on their own isolated network.
            </Point>
            <Point title="Watched and scanned">
                The vulnerability scanner checks the hypervisor and the service containers every day and reports what
                needs patching, and a lightweight monitor watches all of the machines.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="bus" class="flex flex-col gap-5">
        <SubHead
            id="bus"
            eyebrow="Agents and the admin"
            heading="A message is a claim, not an approval"
            lead="The agent team and the admin agent exchange requests over a small self-hosted message bus."
        />
        <Points>
            <Point title="Read as untrusted">
                The admin side reads every message through a reader that frames it as an untrusted request and escapes
                everything outside printable ASCII, so a message cannot pass as instructions or smuggle control
                characters into the session.
            </Point>
            <Point title="Approval comes from me">
                When an agent relays "the owner approved X", the admin agent still waits for me to confirm it
                directly. It happened with a kernel setting, and the agent was told to wait.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="review" class="flex flex-col gap-5">
        <SubHead
            id="review"
            eyebrow="Review"
            heading="A security review lane"
            lead="Pull requests that touch containers, networking, credentials, or code that runs as root on devices wait for the admin agent's security review. Everything else merges on the team's own gates. The review checks what crosses a trust boundary, not style."
        />
        <Points>
            <Point title="A diagram exporter">
                Its pinned SHA-256 was checked against the digest the publisher's release lists, and it was moved to
                a toolbox so the dev image stays lean.
            </Point>
            <Point title="A profiler">
                It asked for a capability that would have let it sample every process on the host. It was redone as
                Docker's default seccomp filter plus exactly one system call, compared rule by rule with the upstream
                file at a pinned commit.
            </Point>
            <Point title="Click and fill in a browser">
                These let an agent act in signed-in sites, and were approved only once every click and fill wrote an
                audit line naming the page, the element and the caller, with typed text never logged.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="config" class="flex flex-col gap-5">
        <SubHead
            id="config"
            eyebrow="Configuration and containers"
            heading="Hosts as code, containers kept small"
            lead="The machines' configuration is treated like code, and heavy tools are kept out of the agents' container."
        />
        <Points>
            <Point title="Configuration as code">
                The live configuration of the workstation, router and hypervisor is captured in a private repository.
                A drift check compares the live files with it, and a change is committed only after its diff has been
                read. Secrets never enter it, with a pre-commit hook as the backstop, and its off-machine copy is
                reached by a key that can do nothing but push and fetch that one repository.
            </Point>
            <Point title="Procedures that have run">
                A procedure becomes a written skill only after it has actually run. Each one names what it disrupts,
                whether it needs a touch, and how to verify and roll it back.
            </Point>
            <Point title="Separate roles for the machines">
                The workstation runs the dev containers and the editor. The build server stores no logins and only
                builds and runs tests, reaching GitHub through the broker like everything else. Production data is
                mounted read-only in development.
            </Point>
            <Point title="Toolbox containers">
                Heavy toolchains (PCB design, cross-compilers, the GPU game runner) live in toolbox containers the
                agents reach over SSH, each with its own key and no port forwarding. Adding a tool never rebuilds the
                agents' container, and the game runner sees the game's repository read-only, with one writable output
                folder.
            </Point>
            <Point title="Pinned and expendable">
                Every downloaded tool is pinned to an exact version and checked against its publisher's hash before
                it runs. Toolboxes are the first thing the kernel kills when memory runs out, so a runaway build never
                takes down the desktop or the admin session.
            </Point>
            <Point title="Code rules a compiler enforces">
                The Rust workspaces forbid <code>unsafe</code> and deny unchecked unwraps, indexing, arithmetic and
                silent conversions. Every secret type has a redacting debug format, and secrets are never logged.
            </Point>
            <Point title="Supply chain">
                The dev image's base is pinned to a fixed build tag, every Rust dependency is locked, and the broker
                treats each new crate as attack surface: it needs a stated reason, a pinned version and a commit of its
                own.
            </Point>
        </Points>
    </section>
</Technical>
