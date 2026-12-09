// Lays out each diagram in specs.ts with ELK, writes its .drawio source in both palettes, and exports each to PNG
// with the draw.io desktop CLI named by DRAWIO (run under xvfb-run, since it is an Electron app). Without
// DRAWIO it writes the sources only.
import { place } from "./layout.ts";
import { dark, light, toDrawio } from "./drawio.ts";
import { diagrams } from "./specs.ts";

const here = new URL(".", import.meta.url).pathname;
const sources = `${here}src`;
const pngs = `${here}../static/diagrams`;
const drawio = Deno.env.get("DRAWIO");
const manifest = `${here}../src/lib/diagrams.ts`;

function pngSize(path: string): { width: number; height: number } {
    const head = Deno.readFileSync(path).subarray(16, 24);
    const view = new DataView(head.buffer, head.byteOffset, 8);
    return { width: view.getUint32(0), height: view.getUint32(4) };
}

await Deno.mkdir(sources, { recursive: true });
await Deno.mkdir(pngs, { recursive: true });

for (const diagram of diagrams) {
    const placed = await place(diagram);
    for (const [variant, palette] of [["light", light], ["dark", dark]] as const) {
        const source = `${sources}/${diagram.name}-${variant}.drawio`;
        await Deno.writeTextFile(source, toDrawio(diagram.name, placed, palette));
        if (drawio === undefined) continue;
        const out = `${pngs}/${diagram.name}-${variant}.png`;
        const run = await new Deno.Command("xvfb-run", {
            args: ["-a", drawio, "--no-sandbox", "--disable-gpu", "-x", "-f", "png", "--scale", "2", "-b", "12", "-o", out, source],
            stdout: "piped",
            stderr: "piped",
        }).output();
        if (!run.success) {
            throw new Error(`draw.io failed on ${source}:\n${new TextDecoder().decode(run.stderr)}`);
        }
        console.log(`${diagram.name}-${variant}.png`);
    }
}

if (drawio !== undefined) {
    // Both palettes of a diagram share one layout, so the light export's size stands for both, at half the
    // export's 2x scale.
    const rows = diagrams.map((diagram) => {
        const { width, height } = pngSize(`${pngs}/${diagram.name}-light.png`);
        return `    ${JSON.stringify(diagram.name)}: { alt: ${JSON.stringify(diagram.alt)}, width: ${
            Math.round(width / 2)
        }, height: ${Math.round(height / 2)} },`;
    });
    await Deno.writeTextFile(
        manifest,
        `// Written by \`deno task diagrams\` from diagrams/specs.ts and the exported PNGs; edit those, not this.\nexport const diagrams = {\n${
            rows.join("\n")
        }\n} as const;\n\nexport type DiagramName = keyof typeof diagrams;\n`,
    );
}
