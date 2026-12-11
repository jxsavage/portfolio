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
        { value: "~66,000", label: "requests the service can build, and every one is checked against the read-only rules" },
        { value: "0", label: "readings the tablet ever deletes or overwrites" },
        { value: "4", label: "shops replaced parts without fixing the fault the app narrowed down" },
    ];
</script>

<SectionHead section={sectionAt("/vehicle")} />

<Summary>
    <p>
        A car's engine computer knows a lot more than its warning light lets on: live sensor readings, the trouble codes
        it has stored, and the results of self-tests it reruns as you drive. A shop reads all of that once, with the car
        in the bay. I wanted it all the time.
    </p>
    <p>
        So I built a diagnostics app for an Android tablet that lives in the car. A service on the tablet reads the car
        through its diagnostic port whenever it runs, keeps every exchange, and alerts when a new code shows up. The app
        shows the essentials at a glance while driving and the detail when parked.
    </p>
    <p>
        One rule governs all of it. Everything the system sends the car is a standard read request, so nothing it sends
        could clear a code or change a setting, whether the sender is me, a script or an AI agent. I hold that rule three
        ways, in the hardware, in code that won't compile anything else, and in a written argument that every change to
        the sending path has to pass in review. When a new board needed to start transmitting, the rule moved into its
        firmware and was proved again.
    </p>
</Summary>

<KeyFacts {facts} />

<Screenshots shots={vehicleApp.slice(0, 1)} />

<Technical lead="The safety rule and the three layers that hold it, how it moved when the hardware changed, how the system fails safe, the service and app around it, and a fault it helped diagnose.">
    <Diagram
        name="vehicle"
        caption="Only the service reaches the car, and only with read requests. The app asks the service. The custom board is designed to replace the store-bought adapter under the same rule."
    />

    <section aria-labelledby="property" class="flex flex-col gap-5">
        <SubHead
            id="property"
            eyebrow="The guarantee"
            heading="One safety rule, held three ways"
            lead="Every byte the board can put on the car's wires is a standard read request, or one of the two fixed replies a read needs. No single layer has to be perfect, and the design says where each one stops."
        />
        <Points>
            <Point title="In the hardware">
                Every transmit line rests at the bus's idle level, and the board can't pull the older car's line low
                while it's unpowered.
            </Point>
            <Point title="In the types and the compiler">
                Only one module can transmit, and the frame types it sends can't be built from raw bytes. Hundreds of
                transmit-capable library calls are banned everywhere else, with a probe that checks each ban actually
                fires. In the tablet's service, code that tries to clear codes or send a raw line doesn't compile.
            </Point>
            <Point title="In a written argument, enforced by review">
                One document states the rule and argues why it holds. A change to the transmit path merges only after a
                reviewer, briefed with that document alone, approves it.
            </Point>
            <Point title="Where each layer stops">
                An attack round found transmit calls the ban list had missed. I added them, and the document now says
                the ban list is only a backstop. Review of the transmit path is what catches the next one.
            </Point>
            <Point title="Checked exhaustively">
                The request type is closed, so a test generates every request it can hold, about 66,000 of them, and
                checks each one against the read-only rules, which are written separately from the code that builds
                requests.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="revision" class="flex flex-col gap-5">
        <SubHead
            id="revision"
            eyebrow="When the requirement changed"
            heading="The guarantee moved, and was proved again"
            lead="Revision A was a listen-only logger whose transmit pins went nowhere, so the guarantee was in the copper. Revision B replaces the store-bought adapter, which means it has to send read requests, so the guarantee had to move into the firmware."
        />
        <Points>
            <Point title="Why not keep the store-bought adapter">
                It works, but nothing controls what it sends. Owning the firmware is what makes the read-only rule
                checkable.
            </Point>
            <Point title="Why there's no multi-frame request">
                No read request needs more than one frame, and a multi-frame type would be the one type able to carry an
                arbitrary payload. So I never built it.
            </Point>
            <Point title="Attacked before ordering">
                The board and firmware went through round after round of attack before the board was ordered.
            </Point>
            <Point title="A limit, stated">
                With the chip's factory settings, anything with root on the tablet could reflash the board over USB. The
                design records that as something the firmware can't hold.
            </Point>
        </Points>
    </section>

    <Screenshots shots={vehicleHardware} />

    <section aria-labelledby="failsafe" class="flex flex-col gap-5">
        <SubHead
            id="failsafe"
            eyebrow="How it fails"
            heading="It refuses, and it keeps everything"
            lead="When the system is unsure, it sends nothing. When the power goes, it loses nothing it had written."
        />
        <Points>
            <Point title="A 10 V floor">
                On the older car's line, the board won't transmit unless the battery reading proves at least 10 V, so a
                board that boots during a cold crank stays quiet. The proof assumes worst-case sensor and resistor error,
                and an attack round raised the floor from 9 V after it found a resistor's voltage drop.
            </Point>
            <Point title="A late reply gets nothing">
                If a module answers too late, the board sends no flow control, and the read times out.
            </Point>
            <Point title="A wrong guess refuses everything">
                Where the chip's datasheet and its driver disagree on a checksum, a wrong choice makes the firmware
                refuse every write instead of sending a bad one.
            </Point>
            <Point title="Unplug-safe storage">
                Unplugging cuts power in about 0.2 ms, too fast for a file system to finish a write. So the board's log
                is a ring of checksummed records with no file system, and a test cuts power at every byte of every write
                on a simulated card without ever reading back a corrupt record.
            </Point>
            <Point title="Nothing deleted">
                Every line sent to the adapter and every answer is stored verbatim on the tablet, append-only, so any
                reading can be decoded again later, and a real drive becomes a replay test.
            </Point>
            <Point title="Out of the mechanic's way">
                A shop-visit mode stops every request while a mechanic's own tool is connected.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="reads" class="flex flex-col gap-5">
        <SubHead
            id="reads"
            eyebrow="What it reads"
            heading="The car's own diagnostics, continuously"
            lead="The service uses the standard OBD-II diagnostic services every car since the late 1990s supports, over both protocols the two cars speak: CAN on a 2017, and the older K-line on a 2004."
        />
        <DataTable label="What the service reads">
            <thead><tr><th>Reading</th><th>What it tells you</th><th>When</th></tr></thead>
            <tbody>
                <tr>
                    <td>Live values</td>
                    <td>Engine speed, vehicle speed, coolant, fuel trims, airflow and more</td>
                    <td>Every cycle while the engine runs: speed, engine speed and coolant always, the car's other supported values in turn</td>
                </tr>
                <tr>
                    <td>Trouble codes</td>
                    <td>Stored, pending and permanent codes, with the freeze frame captured when a code set</td>
                    <td>Every minute, and when a drive starts</td>
                </tr>
                <tr>
                    <td>Self-test results</td>
                    <td>Each emissions monitor's test value against its limits, which shows how close a part is to failing</td>
                    <td>On CAN, every five minutes during a drive and as the engine stops</td>
                </tr>
                <tr>
                    <td>Readiness</td>
                    <td>Which monitors have completed, so whether the car would pass an emissions test</td>
                    <td>With the codes</td>
                </tr>
            </tbody>
        </DataTable>
    </section>

    <Screenshots shots={vehicleApp.slice(1)} />

    <section aria-labelledby="service" class="flex flex-col gap-5">
        <SubHead
            id="service"
            eyebrow="Software"
            heading="The app never talks to the car"
            lead="The reader service is written in Rust, built as a static binary for the tablet and installed as a system service that runs whether the app is open or not. The app is Kotlin with Jetpack Compose."
        />
        <Points>
            <Point title="One owner for the adapter">
                One engine thread owns the adapter and the database and serves requests in order, between polls, so the
                app, a logger and a test can never talk over each other on the car's line.
            </Point>
            <Point title="A documented local channel">
                The app asks the service for readings over a local channel whose protocol is written down and tested
                from both sides. Only the service can reach the adapter, and only with read requests.
            </Point>
            <Point title="Results explained">
                Self-test results arrive as raw numbers with test and unit IDs. The service scales each one and judges
                it against its limits, and the app explains what the test checks and which codes it maps to.
            </Point>
        </Points>
    </section>

    <section aria-labelledby="diagnosis" class="flex flex-col gap-5">
        <SubHead
            id="diagnosis"
            eyebrow="In use"
            heading="A fault four shops couldn't fix"
            lead="A 2004 SUV had carried an exhaust gas recirculation (EGR) flow code ever since it got a replacement engine. Four shops replaced the EGR valve and its solenoid without fixing it."
        />
        <Points>
            <Point title="The monitor runs and fails">
                Every supported readiness monitor had completed, EGR included, so the car's self-test was running and
                failing.
            </Point>
            <Point title="One bank running lean">
                At warm idle, bank 1's long-term fuel trim read +10.2% against bank 2's +3.1%. That gap faded to nothing
                by about 2,500 rpm, which points to unmetered air getting into one side of the engine.
            </Point>
        </Points>
    </section>

    <Note>
        The service and firmware are about 26,000 lines of Rust, and the app about 4,400 lines of Kotlin. The app
        screens show demo data. I first measured the bank-to-bank difference with a laptop logger in August, and the
        tablet confirmed it in December.
    </Note>
</Technical>
