// The build is the fixture, so this test runs it; that costs a few seconds and is the only way the claims
// below mean anything.
import { assert, assertEquals } from "@std/assert";
import { tabs } from "./src/lib/sections.ts";

const here = new URL(".", import.meta.url).pathname;
const build = `${here}build`;
const maxBytes = 10 * 1024 * 1024;

const built = await new Deno.Command("deno", {
    args: ["task", "build"],
    cwd: here,
    env: { BASE_PATH: "" },
    stdout: "piped",
    stderr: "piped",
}).output();
if (!built.success) {
    throw new Error(`deno task build failed:\n${new TextDecoder().decode(built.stderr)}`);
}

function declaredRoutes(): string[] {
    const routes: string[] = [];
    const walk = (dir: string, route: string) => {
        for (const item of Deno.readDirSync(dir)) {
            if (item.isDirectory) walk(`${dir}/${item.name}`, `${route}/${item.name}`);
            else if (item.name === "+page.svelte") routes.push(route === "" ? "/" : route);
        }
    };
    walk(`${here}src/routes`, "");
    return routes.toSorted();
}

function htmlFor(route: string): string {
    return Deno.readTextFileSync(route === "/" ? `${build}/index.html` : `${build}${route}/index.html`);
}

function decode(text: string): string {
    return text
        .replaceAll("&#39;", "'")
        .replaceAll("&quot;", '"')
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&amp;", "&");
}

function filesUnder(dir: string): string[] {
    return [...Deno.readDirSync(dir)].flatMap((item) => {
        const path = `${dir}/${item.name}`;
        return item.isDirectory ? filesUnder(path) : [path];
    });
}

Deno.test("every page in the source tree is a tab, and every tab is a page", () => {
    assertEquals(declaredRoutes(), tabs.map((t) => t.route).toSorted());
});

Deno.test("every tab is prerendered with its heading as the page's one h1", () => {
    for (const tab of tabs) {
        const h1s = [...htmlFor(tab.route).matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)].map((m) => decode(m[1] ?? ""));
        assertEquals(h1s, [tab.heading], `${tab.route} headings`);
    }
});

Deno.test("each page marks its own tab, and only that one, as current", () => {
    for (const tab of tabs) {
        const marked = [...htmlFor(tab.route).matchAll(/<a\b[^>]*aria-current="page"[^>]*>\s*(.*?)\s*<\/a>/gs)]
            .map((m) => decode(m[1] ?? ""));
        assertEquals(marked, [tab.label], `${tab.route} current tab`);
    }
});

Deno.test("pages carry only the theme script, and default to dark without it", () => {
    for (const tab of tabs) {
        const html = htmlFor(tab.route);
        const scripts = [...html.matchAll(/<script\b([^>]*)>/g)].map((m) => m[1]?.trim() ?? "");
        assertEquals(scripts, ['id="theme"'], `${tab.route} scripts`);
        assert(/<html lang="en" data-theme="dark">/.test(html), `${tab.route} is not dark by default`);
        assert(/<button\b[^>]*id="theme-toggle"[^>]*\bhidden\b/s.test(html), `${tab.route} shows a toggle that needs JavaScript`);
    }
});

Deno.test("every diagram a page shows exists in both palettes", () => {
    for (const tab of tabs) {
        for (const m of htmlFor(tab.route).matchAll(/src="[^"]*\/diagrams\/([a-z-]+)-(light|dark)\.png"/g)) {
            for (const variant of ["light", "dark"]) {
                Deno.statSync(`${build}/diagrams/${m[1]}-${variant}.png`);
            }
        }
    }
});

Deno.test("every page shows at least one diagram", () => {
    for (const tab of tabs) {
        assert(/\/diagrams\/[a-z-]+-dark\.png/.test(htmlFor(tab.route)), `${tab.route} has no diagram`);
    }
});

Deno.test("no file in build/ or static/ is over 10 MB", () => {
    for (const file of [...filesUnder(build), ...filesUnder(`${here}static`)]) {
        const size = Deno.statSync(file).size;
        assert(size <= maxBytes, `${file} is ${size} bytes, over the 10 MB limit`);
    }
});
