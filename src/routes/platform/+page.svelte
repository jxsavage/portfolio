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
    import Note from "$lib/Note.svelte";

    const facts = [
        { value: "39.8% → 62.7%", label: "first-hit accuracy on held-out support cases, with the gain confirmed by a random control" },
        { value: "5", label: "identity tiers, none able to do everything" },
    ];
</script>

<SectionHead section={sectionAt("/platform")} />

<Summary>
    <p>
        Microsoft Power Platform runs a large share of business software. Its database, Dataverse, holds the data
        behind modules like Sales and Customer Service. My day job is building on it, and this was a separate
        experiment in how far it can be pushed, for building and for automation alike.
    </p>
    <p>
        The most useful thing I learned was about trust. Some of the platform's admin calls report success, sometimes
        even read back correctly, and still never take effect. So every change goes through a gate that records it, and
        every tool tracks whether its success has been proven where the change is actually used.
    </p>
    <p>
        Around that, I tested how far the platform can be customized, with controls inside its own forms, a dashboard
        inside its shell, a portal of my own outside it, and a mobile app over that portal. I connected Dataverse to
        Teams and SharePoint so delivery work shows up where people already are. And I ran AI experiments on the CRM
        data, such as matching a new support case to the right past resolution.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical lead="The gate and how it handles a success it hasn't proven, least privilege, the customization surfaces, Teams, SharePoint and mobile, and the AI experiments.">
    <Diagram
        name="platform"
        caption="Every act on an environment goes through the gate. The surfaces, Microsoft 365 and the labs sit around Dataverse and its CRM modules."
    />

    <section aria-labelledby="gate" class="flex flex-col gap-5">
        <SubHead
            id="gate"
            eyebrow="Building"
            heading="A standard, gated way for changes to land"
            lead="Dataverse has no preview, no diff and no undo for a change, and no vendor tool spans Dataverse and Azure. I wanted to know whether a change there could be made as safe as an infrastructure deployment."
        />
        <Points>
            <Point title="Every act through a gate">
                Agents and the command line hold no credentials. A run asks the gate, which decides on and records every
                call. A separate process holds the credentials and makes the call, and it can't edit the record of what
                ran. Each run is a durable workflow, so a step that fails or waits for approval picks up where it
                stopped.
            </Point>
            <Point title="Some calls report success and do nothing">
                A minority of admin calls return success, sometimes even read back correctly, and the change never
                reaches whatever uses it. Which calls do that is a judgment no test can hold, so it's recorded as data.
                Every tool carries a reliability state, and proof means the consumer actually shows the change. An HTTP
                204 doesn't count. A tool whose success might not be real has to declare a verification step, or the
                catalog refuses to load.
            </Point>
            <Point title="Documented, or dated">
                Each tool also states whether Microsoft documents the behavior it relies on. Where nobody documents it,
                the tool records the date it was searched and what was observed.
            </Point>
            <Point title="Five checks by design">
                Every change has to pass five checks before it's accepted: shape, schema, references to things that
                really exist, business rules, and then the platform's own acceptance and a read-back. The flow is
                snapshot, plan, validate, apply, verify, and roll back on failure.
            </Point>
            <Point title="One command line">
                The tools are declared once, as data, and become both what the gate accepts and the verbs of one command
                line, so there can't be a command for something the gate would refuse.
            </Point>
            <Point title="Provisioning as code">
                Environments are created, bound to their identity tiers and seeded by declared tools. Pure Azure is left
                to Bicep, which already plans and verifies, so I only built the Dataverse side and the seam between
                them.
            </Point>
            <Point title="Build around the module">
                Work inside Sales or Customer Service extends their tables and processes and never rebuilds them,
                because whoever runs it already licenses those modules and Microsoft maintains them.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="privilege" class="flex flex-col gap-5">
        <SubHead
            id="privilege"
            eyebrow="Least privilege"
            heading="No identity that can do everything"
            lead="The platform makes it easy to run everything as one all-powerful app user. I wanted to see how far that could be split."
        />
        <DataTable label="Dataverse identity tiers">
            <thead><tr><th>Tier</th><th>What it does</th><th>Who enforces the scope</th></tr></thead>
            <tbody>
                <tr><td>App</td><td>Portal reads, least-privilege read role, no right to act as a user</td><td>My code injects the row filter</td></tr>
                <tr><td>Delegated</td><td>Exchanges a licensed user's own token</td><td>Dataverse, as that user</td></tr>
                <tr><td>Impersonate</td><td>Acts as a licensed user from inside the platform, on its own tier</td><td>Dataverse</td></tr>
                <tr><td>Automation</td><td>A feature's unattended flows, with a role derived from the flows it owns</td><td>Dataverse</td></tr>
                <tr><td>Admin</td><td>Seeding and setup only</td><td>Refuses to start where it is not configured</td></tr>
            </tbody>
        </DataTable>
        <Points>
            <Point title="Tiers that refuse">
                Asking for a tier whose credential isn't configured throws, so a runtime-only host can't mint an admin
                client, and the broad right to act as any user never sits on the API's own identity.
            </Point>
            <Point title="Default-deny reads">
                Reads are default-deny. A grant that can't be scoped resolves to no rows and the query never runs, so a
                full table can't leak. Power Pages permissions are honored by reading the site's real configuration and
                failing closed.
            </Point>
            <Point title="Four Graph identities">
                One registration holding every Microsoft Graph permission would have given tenant-wide SharePoint write
                to a meeting-transcript reader. So Teams, read-only assessment, building and admin each get their own
                registration, and the building identity has no tenant-wide site access. It's granted each site it may
                touch, one at a time.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="surfaces" class="flex flex-col gap-5">
        <SubHead
            id="surfaces"
            eyebrow="Customization"
            heading="Four ways into the user's screen"
            lead="One shared Svelte component set renders on every surface through an adapter, so the same grid shows up in the native form, in the shell, in a portal and on a phone."
        />
        <DataTable label="Customization surfaces, and what each took">
            <thead><tr><th>Surface</th><th>What it is</th><th>What it took</th></tr></thead>
            <tbody>
                <tr>
                    <td>PCF controls</td>
                    <td>Custom controls inside the client's own forms; the grid works with any entity</td>
                    <td>A case grid on Customer Service took only a new binding</td>
                </tr>
                <tr>
                    <td>Embedded dashboard</td>
                    <td>My own UI inside the platform's shell, beside native components</td>
                    <td>Runs inside the platform's own page; a browser driver renders it there so it can be checked automatically</td>
                </tr>
                <tr>
                    <td>Owned portal</td>
                    <td>A standalone app outside the shell, over my own API</td>
                    <td>Authorization honored from Dataverse and Power Pages, never emulated</td>
                </tr>
                <tr>
                    <td>In-shell proxy</td>
                    <td>A custom API and plug-in that forward from inside the platform to my API</td>
                    <td>A signed plug-in assembly, asserting the user it acts for</td>
                </tr>
            </tbody>
        </DataTable>
        <Points>
            <Point title="Show what the server enforces">
                Rules the platform enforces, like plug-ins, calculated columns, security and concurrency, are always left
                to the platform, and the screens show its result. Only form behavior such as field validation and save
                order is copied, so screens respond faster.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="m365" class="flex flex-col gap-5">
        <SubHead
            id="m365"
            eyebrow="Teams, SharePoint and mobile"
            heading="Work shows up where people already are"
            lead="A delivery lab put an engagement's evidence into Teams, and a mobile shell fed it from a phone."
        />
        <Points>
            <Point title="A Teams tab per channel">
                The tab shows a channel's activity, its environments' health graded against the supported configuration,
                and where the engagement is in its process. A Teams tab inherits nothing. Its token is issued for its own
                registration, and everything else goes through an on-behalf-of exchange on the backend.
            </Point>
            <Point title="Meetings that can be read back">
                Graph never transcribes a meeting created through the online-meeting API, only one booked as a calendar
                event. So meetings get booked as events, set to record, and their transcripts are read back into the
                engagement's record once they end.
            </Point>
            <Point title="A mobile shell over the portal">
                A .NET MAUI Android shell signs in with MSAL and hosts the portal in a web view, through a bridge of
                exactly three calls: get a token, get the account, and open a link.
            </Point>
            <Point title="Capture to SharePoint">
                One button on the phone takes a screenshot or photo with a note. It lands as a feedback item on the
                record on screen, with the image in the channel's SharePoint folder, a line in the Teams tab and a ping
                to the channel.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="ai" class="flex flex-col gap-5">
        <SubHead
            id="ai"
            eyebrow="AI experiments"
            heading="From a new support case to the right past resolution"
            lead="The retrieval lab asked whether a new Customer Service case could be matched to the resolution of a similar past one, as a first step toward agent-assisted case resolution. It ran on local models, with no per-call cost."
        />
        <Points>
            <Point title="The rig">
                Support cases from a public forum became Dataverse case rows, with their embeddings in PostgreSQL with
                pgvector, reached through a tenant-scoped, default-deny retrieval interface. A set of human-labeled
                case-to-resolution pairs is the scoreboard.
            </Point>
            <Point title="A result that survived its control">
                Boosting candidates that mention the same app as the new case took first-hit accuracy from 39.8% to
                62.7% on held-out cases. The same boost on random candidates dropped it to 11.6%, so the gain comes from
                the signal. Tuning on the evaluation set had inflated my first figure by about as much as an adversarial
                review predicted, so I restated it on held-out data.
            </Point>
            <Point title="A result that didn't survive">
                Used as a hard filter, the same kind of signal hurt. Filtering candidates by facets a model extracted
                looked like a big gain until an independent rebuild ran a control. A random filter of the same pool size
                beat the facet filters at the first result, so the gain had come from the smaller pool.
            </Point>
            <Point title="Its limit">
                That 62.7% is for a pool of about 640 cases, and accuracy falls about six points every time the pool
                doubles. A real support history is several doublings bigger, so the number wouldn't hold there as it
                stands.
            </Point>
            <Point title="What it changed">
                Ranking past cases is only one of three jobs, alongside diagnosing the cause and writing the fix. Even
                the top 50 results hold the right resolution only about 79% of the time, which caps any reranker built on
                top. That pointed the work at diagnosis first.
            </Point>
        </Points>
    </section>

    <Note>The platform, its labs and their tooling are about 207,000 lines of C#.</Note>
</Technical>
