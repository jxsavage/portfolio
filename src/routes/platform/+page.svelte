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
        { value: "73", label: "tools whose success has been proven downstream; 44 more are still to test" },
        { value: "143", label: "declared tools, each recording whether Microsoft documents what it relies on" },
        { value: "39.8% → 62.7%", label: "first-hit accuracy on held-out support cases, with the gain confirmed by a random control" },
        { value: "5", label: "identity tiers, none able to do everything" },
    ];
</script>

<SectionHead section={sectionAt("/platform")} />

<Summary>
    <p>
        Microsoft Power Platform runs a large share of business software: Dataverse, the platform's database, holds
        the data, and modules like Sales and Customer Service sit on top. My day job is building on it. This was a
        separate experiment in how far it can be pushed, for building and for automation alike.
    </p>
    <p>
        The most useful finding was about trust. Some of the platform's admin calls report success, may even read
        back correctly, and still never take effect. So every change goes through a gate that records it, and every
        tool records whether its success has been proven where the change is actually used.
    </p>
    <p>
        Around that, it covered how far the platform can be customized: controls inside its own forms, a dashboard inside its
        shell, a portal of my own outside it, and a mobile app over that portal. It connected Dataverse to Teams and
        SharePoint, so delivery work shows up where people already are. And it ran AI experiments on the CRM data, such as finding the right past resolution
        for a new support case. All of it ran against trial and developer environments, not production.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="The gate and how it treats a success it has not proven, least privilege, the customization surfaces, Teams and SharePoint, mobile, and the AI experiments."
>
    <Diagram
        name="platform"
        caption="Every act on an environment goes through the gate; the surfaces, Microsoft 365 and the labs sit around Dataverse and its CRM modules."
    />

    <section aria-labelledby="gate" class="flex flex-col gap-5">
        <SubHead
            id="gate"
            eyebrow="Building"
            heading="A standard, gated way for changes to land"
            lead="Dataverse has no preview, no diff and no undo for a change, and no vendor tool spans Dataverse and Azure. So the question was whether a change could be made as safe as an infrastructure deployment."
        />
        <Points>
            <Point title="Every act through a gate">
                Agents and the command line hold no credentials. A run asks the gate, which decides and records every
                call; a separate process holds the credentials and runs the call, and cannot edit the record of what
                ran. The run is a
                durable workflow, so a step that fails or waits for approval resumes where it stopped.
            </Point>
            <Point title="Some calls report success and do nothing">
                A minority of admin calls return success, may even read back correctly, and the change never reaches
                what uses it. Which calls do that is a judgment no test can hold, so it is recorded as data: every
                tool carries a reliability state, and proof means the consumer shows the change, not an HTTP 204. A
                tool whose success may not be real must declare a verification step, or the catalog refuses to load.
                Today 73 tools are proven, 44 still need testing and 18 are unrated.
            </Point>
            <Point title="Documented, or dated">
                Each tool also states whether Microsoft documents the behaviour it relies on. 72 cite documentation;
                30 rely on behaviour nobody documents, each with the date it was searched and what was observed.
            </Point>
            <Point title="Five checks by design">
                The design rule is that every change passes five checks before it is accepted: shape, schema,
                references to what really exists, business rules, then the platform's own acceptance and a read-back.
                The pattern is snapshot, plan, validate, apply, verify, and roll back on failure.
            </Point>
            <Point title="One command line">
                The 143 tools are declared once, as data, and become both what the gate accepts and the verbs of
                one command line, so a command cannot exist for an act the gate would refuse.
            </Point>
            <Point title="Provisioning as code">
                Environments are created, bound to their identity tiers and seeded by declared tools; pure Azure is
                left to Bicep, which already plans and verifies, and only the Dataverse side and the seam between
                them were built.
            </Point>
            <Point title="Build around the module">
                A finding that became a rule: work inside Sales or Customer Service extends their tables and processes
                and never rebuilds them, because whoever runs it already licenses those modules and Microsoft
                maintains them.
            </Point>
            <Point title="What it took">
                Getting a Customer Service environment at all took a trial: the case table cannot exist without the
                module's licence.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="privilege" class="flex flex-col gap-5">
        <SubHead
            id="privilege"
            eyebrow="Least privilege"
            heading="No identity that can do everything"
            lead="The platform makes it easy to run everything as one all-powerful app user. The experiment tested how far that could be split."
        />
        <DataTable label="Dataverse identity tiers">
            <thead><tr><th>Tier</th><th>What it does</th><th>Who enforces the scope</th></tr></thead>
            <tbody>
                <tr><td>App</td><td>Portal reads, least-privilege read role, no right to act as a user</td><td>Our code injects the row filter</td></tr>
                <tr><td>Delegated</td><td>Exchanges a licensed user's own token</td><td>Dataverse, as that user</td></tr>
                <tr><td>Impersonate</td><td>Acts as a licensed user from inside the platform, on its own tier</td><td>Dataverse</td></tr>
                <tr><td>Automation</td><td>A feature's unattended flows, with a role derived from the flows it owns</td><td>Dataverse</td></tr>
                <tr><td>Admin</td><td>Seeding and setup only</td><td>Refuses to start where it is not configured</td></tr>
            </tbody>
        </DataTable>
        <Points>
            <Point title="Tiers that refuse">
                Asking for a tier whose credential is not configured throws, so a runtime-only host cannot mint an
                admin client, and the broad right to act as any user never sits on the API's own identity.
            </Point>
            <Point title="Default-deny reads">
                Authorization is default-deny and never leaks a full table: a grant that cannot be scoped resolves to
                "no rows", which means do not run the query at all. Power Pages permissions are honoured, not
                rebuilt, by reading the site's real configuration and failing closed.
            </Point>
            <Point title="Four Graph identities">
                One registration holding every Microsoft Graph permission would have handed tenant-wide SharePoint
                write to a meeting-transcript reader. The split gives Teams, read-only assessment, building and admin
                their own registrations, and the building identity holds no tenant-wide site access: it is granted
                each site it may touch, one at a time.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="surfaces" class="flex flex-col gap-5">
        <SubHead
            id="surfaces"
            eyebrow="Customization"
            heading="Four ways into the user's screen"
            lead="One shared Svelte component set renders on every surface through an adapter, so the same grid appears in the native form, in the shell, in a portal and on a phone."
        />
        <DataTable label="Customization surfaces, and what each took">
            <thead><tr><th>Surface</th><th>What it is</th><th>What it took</th></tr></thead>
            <tbody>
                <tr>
                    <td>PCF controls</td>
                    <td>Custom controls inside the client's own forms; the grid is entity-agnostic</td>
                    <td>A case grid on Customer Service was a binding task, not a rewrite</td>
                </tr>
                <tr>
                    <td>Embedded dashboard</td>
                    <td>Owned UI inside the platform's shell, beside native components</td>
                    <td>Runs inside the platform's own page; a browser driver renders it there so it can be checked automatically</td>
                </tr>
                <tr>
                    <td>Owned portal</td>
                    <td>A standalone app outside the shell, over an owned API</td>
                    <td>Authorization honoured from Dataverse and Power Pages, never emulated</td>
                </tr>
                <tr>
                    <td>In-shell proxy</td>
                    <td>A custom API and plug-in that forward from inside the platform to the owned API</td>
                    <td>A signed plug-in assembly, asserting the user it acts for</td>
                </tr>
            </tbody>
        </DataTable>
        <Points>
            <Point title="Surface what the server enforces">
                Rules the platform enforces (plug-ins, calculated columns, security and concurrency) are always left
                to the platform, and the surfaces show its result. Only form behaviour, such as field validation and
                save order, is copied, so screens respond faster.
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
                The tab shows a channel's activity, its environments' health graded against the supported
                configuration, and where the engagement is in its process. A Teams tab inherits nothing: its token's
                audience is its own registration, and everything else is an on-behalf-of exchange on the backend.
            </Point>
            <Point title="Meetings that can be read back">
                A finding from the docs: Graph never transcribes a meeting created through the online-meeting API,
                only one booked as a calendar event. So meetings are booked as events, set to record, and their
                transcripts read back into the engagement's record once they end.
            </Point>
            <Point title="A mobile shell over the portal">
                A .NET MAUI Android shell signs in with MSAL and hosts the owned portal in a web view, through a
                bridge of exactly three calls: a token, the account, and open a link.
            </Point>
            <Point title="Capture to SharePoint">
                One button on the phone takes a screenshot or photo and a note; it lands as a feedback item on the
                record on screen, with the image in the channel's SharePoint folder, a line in the Teams tab and a
                ping to the channel.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="ai" class="flex flex-col gap-5">
        <SubHead
            id="ai"
            eyebrow="AI experiments"
            heading="From a new support case to the right past resolution"
            lead="The retrieval lab asked whether a new Customer Service case could be matched to the resolution of a similar past one, as the first step toward agent-assisted case resolution. It ran on local models, at no per-call cost."
        />
        <Points>
            <Point title="The rig">
                Support cases from a public forum became Dataverse case rows, with their embeddings in PostgreSQL
                with pgvector, keyed by the case's ID and reached through a tenant-scoped, default-deny retrieval
                port. 777 human-labeled case-to-resolution pairs are the scoreboard.
            </Point>
            <Point title="The baseline">
                Plain vector search found a case's own accepted resolution first 41.8% of the time and in the top ten
                68.9% of the time.
            </Point>
            <Point title="An honest negative">
                As a hard filter, the same kind of signal hurt. Filtering candidates by model-extracted facets looked like a large gain, until an independent rebuild
                ran a control: a random filter of the same pool size beat the facet filters at the first result. The
                gain was the smaller pool, not the facets.
            </Point>
            <Point title="A result that survived its control">
                Boosting candidates that mention the same app as the new case took first-hit accuracy from 39.8% to
                62.7% on held-out cases. The same boost on random candidates dropped it to 11.6%, so the gain is the
                signal, not the ranking. Tuning on the evaluation set had inflated the first figure by 3.3 points, close
                to the 3.7 an adversarial review predicted, so it was restated on held-out data.
            </Point>
            <Point title="Its limit">
                That 62.7% is for a pool of about 640 cases, and accuracy falls about 5.8 points each time the pool
                doubles. A real support history is several doublings larger, so the number would not survive there
                as it stands.
            </Point>
            <Point title="What it changed">
                Ranking past cases is only one of three jobs: diagnosing a cause, finding precedent, and writing the
                fix. Even the top 50 results hold the right resolution only 79.3% of the time, which caps any reranker
                built on top, and points the work at diagnosis first.
            </Point>
        </Points>
    </section>
    <Note>
        Scale: about 207,000 lines of C# across the platform, its labs and their tooling.
    </Note>
</Technical>
