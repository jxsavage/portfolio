<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import { vehicleApp, vehicleHardware } from "$lib/screenshots.ts";
    import SectionHead from "$lib/SectionHead.svelte";
    import Summary from "$lib/Summary.svelte";
    import KeyFacts from "$lib/KeyFacts.svelte";
    import Technical from "$lib/Technical.svelte";
    import SubHead from "$lib/SubHead.svelte";
    import Diagram from "$lib/Diagram.svelte";
    import Screenshots from "$lib/Screenshots.svelte";
    import Points from "$lib/Points.svelte";
    import Point from "$lib/Point.svelte";
    import DataTable from "$lib/DataTable.svelte";
    import Note from "$lib/Note.svelte";

    const facts = [
        { value: "2", label: "cars: a 2004 on K-line, a 2018 on CAN" },
        { value: "Every minute", label: "trouble codes re-read during a drive" },
        { value: "Every 5 min", label: "self-test results re-read on the CAN car" },
        { value: "11,000", label: "lines of Rust and Kotlin, app to firmware" },
    ];
</script>

<SectionHead section={sectionAt("/vehicle")} />

<Summary>
    <p>
        A car's engine computer knows a lot more than its warning light says: live sensor readings, the trouble codes it
        has stored, and the results of its own self-tests, which it reruns as you drive. A shop reads them once, with
        the car in the bay. I wanted them all the time.
    </p>
    <p>
        So I built a diagnostics app for an Android tablet that lives in the car. A diagnostic adapter plugs into the
        car's OBD-II port, and a service on the tablet reads the car whenever it runs: live values like engine speed,
        coolant and fuel trims while you drive, trouble codes every minute, and, on the newer car, the self-test
        results every five minutes. Every reading is kept, drive by drive, so a fault can be watched developing rather than caught in one
        snapshot. The app shows it at a glance while driving and in detail when parked, explains each code and test in
        plain words, and alerts when a new code appears.
    </p>
    <p>
        It is doing real work: on a 2004 SUV whose emissions fault four shops had not fixed, its readings pointed to a
        vacuum or exhaust leak on one side of the engine, and gave the next shop a specific list of what to test. It
        can only read from the car, never write, so neither I nor an automated script can change anything in it by
        mistake.
    </p>
</Summary>

<KeyFacts {facts} />

<Screenshots shots={vehicleApp.slice(0, 1)} />

<Technical
    lead="What it reads and when, how the app presents it, a real diagnosis it made, the service underneath, and the hardware in development."
>
    <Diagram
        name="vehicle"
        caption="An off-the-shelf adapter feeds the reader service on the tablet today; the custom CAN board adds the car's raw bus traffic when it is built."
    />

    <section aria-labelledby="reads" class="flex flex-col gap-5">
        <SubHead
            id="reads"
            eyebrow="What it reads"
            heading="The car's own diagnostics, continuously"
            lead="The service uses the standard OBD-II diagnostic services every car since the late 1990s supports, over both protocols the two cars speak: CAN on the 2018, and the older K-line on the 2004."
        />
        <DataTable label="What the service reads">
            <thead><tr><th>Reading</th><th>What it tells you</th><th>When</th></tr></thead>
            <tbody>
                <tr>
                    <td>Live values</td>
                    <td>Engine speed, vehicle speed, coolant, fuel trims, airflow and more</td>
                    <td>Every poll cycle while the app wants live values</td>
                </tr>
                <tr>
                    <td>Trouble codes</td>
                    <td>Stored, pending and permanent codes, with the freeze frame captured when a code set</td>
                    <td>Every minute, and when a drive opens</td>
                </tr>
                <tr>
                    <td>Self-test results</td>
                    <td>Each emissions monitor's test value against its limits: how close a part is to failing</td>
                    <td>On CAN, every five minutes during a drive and as the engine stops; on request otherwise</td>
                </tr>
                <tr>
                    <td>Readiness</td>
                    <td>Which monitors have completed, so whether the car would pass an emissions test</td>
                    <td>With the codes</td>
                </tr>
            </tbody>
        </DataTable>
        <Points>
            <Point title="Drives, found automatically">
                A drive opens at the first engine speed above zero and ends after a minute at zero. Each drive's
                summary (duration, distance, hottest coolant, codes that appeared) is written once, when it ends. A
                shop-visit mode stops every request while a mechanic's own tool is connected.
            </Point>
            <Point title="Every exchange kept">
                Every line sent to the adapter and every answer is stored verbatim in SQLite on the tablet, so any
                reading can be decoded again later, and a real capture becomes a replay script for the tests.
            </Point>
        </Points>
    </section>

    <Screenshots shots={vehicleApp.slice(1)} />

    <section aria-labelledby="diagnosis" class="flex flex-col gap-5">
        <SubHead
            id="diagnosis"
            eyebrow="In use"
            heading="A fault four shops had missed"
            lead="A 2004 SUV had carried an exhaust gas recirculation (EGR) flow code since a replacement engine; four shops replaced the EGR valve and its solenoid without fixing it. The tablet's readings changed the question."
        />
        <Points>
            <Point title="The monitor runs and fails">
                Every supported readiness monitor was complete, EGR included, so the car's self-test was running and
                failing, not stuck waiting to run.
            </Point>
            <Point title="One bank running lean">
                At warm idle, bank 1's long-term fuel trim read +10.2% against bank 2's +3.1%. The gap of about 6 to 7
                points at idle faded to nothing by about 2,500 rpm: unmetered air reaching one side of the engine,
                which matters most at low airflow.
            </Point>
            <Point title="What it pointed to">
                A vacuum leak on that bank or an exhaust leak ahead of its oxygen sensor, with a misrouted or leaking
                EGR vacuum line as the likely single cause after the engine swap. This engine computer does not report
                manifold pressure, so fuel trims and the self-test were the evidence.
            </Point>
            <Point title="What the shop got">
                A specific request: smoke-test the intake and the EGR vacuum supply against the routing diagram,
                check the EGR passage and the bank-1 exhaust manifold, and clear no codes before diagnosing. The fix is
                proven only when the EGR monitor completes with no code after a drive cycle.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="service" class="flex flex-col gap-5">
        <SubHead
            id="service"
            eyebrow="Software"
            heading="A service and an app with a written contract"
            lead="The reader service is Rust, built as a static binary for the tablet and installed as a system service that runs whether the app is open or not. The app is Kotlin with Jetpack Compose."
        />
        <Points>
            <Point title="One owner for the adapter">
                One engine thread owns the adapter and the database and serves requests in order, so the app, a
                logger and a test can never talk over each other on the car's line.
            </Point>
            <Point title="A socket with a spec">
                The app talks to the service over a Unix socket whose protocol is a written spec with fixtures, tested
                from both sides. The app can ask for readings; it never sends bytes to the car itself.
            </Point>
            <Point title="Results explained">
                Self-test results arrive as raw numbers with test and unit IDs. The service scales each one and gives
                its verdict against its limits; the app explains what the test checks and which codes it maps to, and
                raises a notification when a new code appears.
            </Point>
            <Point title="A guard for the car">
                The service can only read, by construction: everything it can send is one closed request type, and a
                test builds all 66,314 requests that type can hold and checks each against the read set. Programs that
                would clear codes or send a raw command must fail to compile. It protects the car from a careless
                script or agent as much as from me.
            </Point>
        </Points>
    </section>

    <Screenshots shots={vehicleHardware} />

    <section aria-labelledby="board" class="flex flex-col gap-5">
        <SubHead
            id="board"
            eyebrow="Hardware, in development"
            heading="A CAN logger for the raw bus"
            lead="The standard reads show what the engine computer chooses to report. To see the traffic between the car's modules, a small board logs the car's CAN buses directly and streams timestamped frames to the tablet over USB. It is designed and not yet built."
        />
        <Points>
            <Point title="Embedded Rust">
                The firmware is no_std Rust on an ESP32-C6 with two CAN controllers. Its wire format, encoder, stream
                decoder and timestamp unwrapping are a separate crate built and tested on the host.
            </Point>
            <Point title="Listening only">
                Each controller runs in listen-only mode, its transmit signal is routed to no pad, the pad is held at
                the bus's idle level, and the firmware's lints refuse every transmit call.
            </Point>
            <Point title="A board generated from code">
                One generator script holds every part, net and position; KiCad files are its output. The 72 × 26 mm
                two-layer board takes OBD power through a fuse, reverse-polarity diode and transient clamp into a buck
                converter set to 5.02 V, with two CAN transceivers, ESD protection and common-mode chokes.
            </Point>
            <Point title="Rules before the autorouter">
                Critical parts are placed in the generator; the rest is routed by Freerouting within declared rules
                and checked with electrical and design rule checks. The fabrication package comes out of the same
                build, priced at about $68 for a batch of five.
            </Point>
            <Point title="A case for a dashboard">
                The cases are generated in build123d from the same dimensions and sliced for printing. The in-car case
                prints in ASA, since PETG softens about 12 °C above a sunlit dashboard's temperature.
            </Point>
            <Point title="Where it stands">
                The fabrication package is generated; the board is ordered once a few design choices are settled and
                the placeholder dimensions are measured on the parts in hand.
            </Point>
        </Points>
    </section>

    <Note>
        Scale: about 7,400 lines of Rust in the service and firmware and 3,500 lines of Kotlin in the app. The app
        screens show demo data; the diagnosis above is from the tablet's own readings.
    </Note>
</Technical>
