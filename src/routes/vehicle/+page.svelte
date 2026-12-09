<script lang="ts">
    import { sectionAt } from "$lib/sections.ts";
    import { vehicleImages } from "$lib/screenshots.ts";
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
        { value: "4", label: "layers: app, service, firmware, board" },
        { value: "66,314", label: "possible requests, every one checked to be a read" },
        { value: "7,400", label: "lines of Rust in the service and firmware" },
        { value: "72 \u00d7 26 mm", label: "custom board, generated from code" },
    ];
</script>

<SectionHead section={sectionAt("/vehicle")} />

<Summary>
    <p>
        My car had an emissions fault, and the evidence for it lives in the engine computer's self-tests, built up over days of driving. Off-the-shelf tools can read that evidence, but most can also erase it or send commands to the car, and one wrong command can leave a car that will not start.
    </p>
    <p>
        So I built my own diagnostics rig that can only read: an Android tablet app, a Rust service on the tablet that talks to the car, embedded firmware, and a custom circuit board that listens to the car's internal network. At every layer, sending anything other than a read is made impossible to express in the code or the hardware, rather than merely avoided.
    </p>
    <p>
        The app and its service run on the tablet today and track the fault drive by drive. The board is designed; it goes to manufacture once a few design choices are settled and some dimensions are measured on the real parts.
    </p>
</Summary>

<KeyFacts {facts} />

<Technical
    lead="The read-only rule, the service that can only say reads, and a CAN logger that cannot transmit, from firmware to the board's layout."
>

<Diagram
    name="vehicle"
    caption="Two paths into the car, both read-only: standard diagnostic reads through an adapter, and a board that only listens to the CAN bus."
/>

<section aria-labelledby="why" class="flex flex-col gap-5">
    <SubHead
        id="why"
        eyebrow="The problem"
        heading="A real car, with no undo"
        lead="The rig started with an emissions fault: insufficient exhaust gas recirculation flow, whose evidence lives in the car's readiness monitors and on-board test results, built up over days of driving. A wrong request to the engine computer is not a failed test. It can erase that evidence, leave a car that will not start, or need a dealer tool to recover."
    />
    <Points>
        <Point title="The rule">
            Nothing is sent to the car unless it is certainly a read: the standard SAE J1979 read services for
            current data, freeze frames, stored, pending and permanent trouble codes, on-board monitor results and
            vehicle information. Clearing codes, actuator tests, writes, sessions and security access are out of
            reach, and so is sweeping unknown service bytes to see what answers.
        </Point>
        <Point title="Held by construction">
            A rule a person has to remember is a rule that will be broken by an agent at three in the morning. So
            every layer is built so the forbidden thing cannot be expressed, rather than checked for and refused.
        </Point>
    </Points>
</section>

<Screenshots shots={vehicleImages.slice(2)} />

<section aria-labelledby="daemon" class="flex flex-col gap-5">
    <SubHead
        id="daemon"
        eyebrow="Software"
        heading="A daemon that can only say reads"
        lead="On the tablet, a Rust daemon owns the diagnostic adapter, stores what the car says, and serves the app over a Unix socket. It runs as a system service, deployed as a versioned module that reports its own health."
    />
    <Points>
        <Point title="A closed request type">
            Everything the daemon can send is a variant of one type. Only its encoder can build a line for the
            adapter, and the port writes only those lines. A test builds every request the type can hold, all 66,314
            of them, and checks each line against the read set using a grammar written without the encoder.
        </Point>
        <Point title="Programs that must not compile">
            A clear-codes variant, a raw line, a service made from a byte and a raw UDS request each live in a test as
            a program that must fail to compile. Adding a new request is a reviewed commit with my sign-off and a
            change to the repo's rules in the same commit.
        </Point>
        <Point title="Everything recorded">
            Every line sent and every byte printed back is stored verbatim in SQLite, so a capture from a drive
            becomes a replay script for the tests. The daemon decodes the two cars' protocols, 11-bit CAN and the
            older ISO 9141 and 14230 lines, and stores anything else undecoded.
        </Point>
        <Point title="Reads that follow the drive">
            Nothing is sent until the app asks for live values. A drive opens at the first engine speed above zero;
            during it, trouble codes are read every minute and monitor results every five, and each drive's summary is
            written once, when it ends.
        </Point>
        <Point title="Results explained">
            On-board monitor results arrive as raw numbers with test and unit IDs. The daemon scales each one, gives
            its verdict against its limits, and the app explains what the test checks and which trouble codes it
            maps to.
        </Point>
        <Point title="Analysis over time">
            Every reading is an observation with a time, never a snapshot, because the change over time is the
            diagnosis: a monitor must read complete, and a fuel trim difference between banks means something only
            as a trend. PostgreSQL views carry that analysis.
        </Point>
    </Points>
</section>

<Screenshots shots={vehicleImages.slice(0, 2)} />

<section aria-labelledby="board" class="flex flex-col gap-5">
    <SubHead
        id="board"
        eyebrow="Firmware and hardware"
        heading="A CAN logger that cannot transmit"
        lead="To see more than the standard reads expose, a small board logs the car's CAN buses directly and streams timestamped frames to the tablet over USB. It is designed so that it can put no frame on any bus."
    />
    <Points>
        <Point title="Listen-only, four ways">
            Each CAN controller runs in listen-only mode. The controller's transmit signal is routed to no pad. The
            transmit pad is a plain GPIO held at the bus's idle level. And no code path can send: the firmware's
            lints refuse every transmit method and every way to open a controller, except the one call that opens it
            listen-only with no transmit pin.
        </Point>
        <Point title="Embedded Rust">
            The firmware is no_std Rust on an ESP32-C6. Its wire format, encoder, stream decoder and timestamp
            unwrapping are a separate crate built and tested on the host. A bench transmitter for desk testing is a
            separate binary that can send only four standard reads, and is never flashed to a board that goes in a
            car.
        </Point>
        <Point title="A board generated from code">
            One generator script holds every part, net and position; KiCad files are its output. The 72 × 26 mm
            two-layer board takes OBD power through a fuse, reverse-polarity diode and transient clamp into a buck
            converter set to 5.02 V, with two CAN transceivers, ESD protection and common-mode chokes, and the
            microcontroller module on sockets above a copper-free antenna area.
        </Point>
        <Point title="Rules before the autorouter">
            Critical parts are placed by hand in the generator; the rest is routed by Freerouting within declared
            rules, then checked with electrical and design rule checks. The fabrication package, bill of materials
            and placement files come out of the same build, priced at about $68 for a batch of five.
        </Point>
        <Point title="A case for a dashboard">
            The cases are generated in build123d from the same board dimensions, checked against the board, and
            sliced for printing. The in-car case prints in ASA, since PETG softens about 12 °C above a sunlit
            dashboard's temperature.
        </Point>
        <Point title="Where it stands">
            The board is designed and its fabrication package is generated. Fabrication is the next step, once a
            few open design choices are settled and the placeholder dimensions are measured on the parts in hand.
        </Point>
    </Points>
</section>

<DataTable label="The rig, by layer">
    <thead><tr><th>Layer</th><th>Built with</th><th>Read-only held by</th></tr></thead>
    <tbody>
        <tr>
            <td>Android app</td><td>Kotlin</td><td>Talks only to the daemon's socket, through a written protocol spec</td>
        </tr>
        <tr>
            <td>Daemon</td><td>Rust, SQLite</td><td>A closed request type, every value enumerated and checked</td>
        </tr>
        <tr>
            <td>Firmware</td><td>no_std Rust, ESP32-C6</td><td>Listen-only controller, lints refusing every transmit</td>
        </tr>
        <tr><td>Board</td><td>Generated KiCad</td><td>No transmit pad; the pin is held idle</td></tr>
    </tbody>
</DataTable>

<Note>
    Scale: about 7,400 lines of Rust across the daemon and firmware, and 3,500 lines of Kotlin. The app screens above
    show demo data.
</Note>
</Technical>
