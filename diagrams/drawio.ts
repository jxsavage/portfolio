import type { Kind, Placed, Point, Rect } from "./layout.ts";

export type Palette = {
    readonly background: string;
    readonly ink: string;
    readonly muted: string;
    readonly rule: string;
    readonly fills: Readonly<Record<Kind, { readonly fill: string; readonly stroke: string }>>;
};

// The site's tokens (src/app.css), so a diagram sits on its page as if drawn there.
export const light: Palette = {
    background: "#ffffff",
    ink: "#161a24",
    muted: "#545c6e",
    rule: "#d9dde6",
    fills: {
        step: { fill: "#e5eaff", stroke: "#2346c7" },
        plain: { fill: "#f6f7fa", stroke: "#a9b0c0" },
        model: { fill: "#fdf0dc", stroke: "#b45309" },
        good: { fill: "#e3f4ea", stroke: "#1e7a4e" },
        warn: { fill: "#fde8e8", stroke: "#b42318" },
    },
};

export const dark: Palette = {
    background: "#171b24",
    ink: "#e7eaf2",
    muted: "#a3abbd",
    rule: "#2a3040",
    fills: {
        step: { fill: "#1f2744", stroke: "#8ea4ff" },
        plain: { fill: "#10131a", stroke: "#4a5266" },
        model: { fill: "#3a2a12", stroke: "#f5a524" },
        good: { fill: "#163626", stroke: "#5fcf98" },
        warn: { fill: "#3d1a1a", stroke: "#f08a80" },
    },
};

function escape(text: string): string {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function html(title: string, sub: string | undefined, muted: string): string {
    const head = `<b>${escape(title)}</b>`;
    if (sub === undefined) return head;
    const lines = sub.split("\n").map(escape).join("<br>");
    return `${head}<br><font style="font-size:11px" color="${muted}">${lines}</font>`;
}

function geometry(at: Rect): string {
    return `<mxGeometry x="${at.x.toFixed(1)}" y="${at.y.toFixed(1)}" width="${at.w.toFixed(1)}" height="${
        at.h.toFixed(1)
    }" as="geometry"/>`;
}

function cell(id: string, value: string, style: string, parent: string, at: Rect): string {
    return `<mxCell id="${id}" value="${escape(value)}" style="${style}" vertex="1" parent="${parent}">${
        geometry(at)
    }</mxCell>`;
}

export function toDrawio(name: string, placed: Placed, palette: Palette): string {
    const font = "fontFamily=Helvetica;";
    const cells: string[] = [];
    const absolute = new Map<string, Rect>();

    for (const group of placed.groups) {
        absolute.set(group.id, group.at);
        cells.push(cell(
            group.id,
            `<b>${escape(group.title)}</b>`,
            `rounded=1;arcSize=4;whiteSpace=wrap;html=1;${font}fontSize=13;fillColor=none;dashed=1;dashPattern=6 4;strokeColor=${palette.muted};fontColor=${palette.muted};verticalAlign=top;align=left;spacingLeft=12;spacingTop=6;container=1;collapsible=0;`,
            "1",
            group.at,
        ));
    }
    for (const box of placed.boxes) {
        const colors = palette.fills[box.kind ?? "step"];
        const parentAt = box.parent === null ? { x: 0, y: 0 } : absolute.get(box.parent) ?? { x: 0, y: 0 };
        absolute.set(box.id, { x: parentAt.x + box.at.x, y: parentAt.y + box.at.y, w: box.at.w, h: box.at.h });
        cells.push(cell(
            box.id,
            html(box.title, box.sub, palette.muted),
            `rounded=1;arcSize=14;whiteSpace=wrap;html=1;${font}fontSize=13;fillColor=${colors.fill};strokeColor=${colors.stroke};strokeWidth=1.3;fontColor=${palette.ink};`,
            box.parent ?? "1",
            box.at,
        ));
    }
    placed.links.forEach((link, i) => {
        const from = absolute.get(link.from);
        const to = absolute.get(link.to);
        const first = link.points[0];
        const last = link.points[link.points.length - 1];
        if (from === undefined || to === undefined || first === undefined || last === undefined) {
            throw new Error(`${name}: link ${link.from} to ${link.to} has no ends`);
        }
        const rel = (p: Point, r: Rect) =>
            `${((p.x - r.x) / r.w).toFixed(3)}`.replace(/^-0\.000$/, "0") + "," +
            `${((p.y - r.y) / r.h).toFixed(3)}`.replace(/^-0\.000$/, "0");
        const [exitX, exitY] = rel(first, from).split(",");
        const [entryX, entryY] = rel(last, to).split(",");
        const dash = link.dashed === true ? "dashed=1;dashPattern=5 4;" : "";
        const style =
            `edgeStyle=none;rounded=1;html=1;${font}endArrow=block;endFill=1;endSize=7;strokeWidth=1.3;strokeColor=${palette.muted};${dash}exitX=${exitX};exitY=${exitY};exitDx=0;exitDy=0;entryX=${entryX};entryY=${entryY};entryDx=0;entryDy=0;`;
        const bends = link.points.slice(1, -1).map((p) => `<mxPoint x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}"/>`)
            .join("");
        cells.push(
            `<mxCell id="l${i}" style="${style}" edge="1" parent="1" source="${link.from}" target="${link.to}"><mxGeometry relative="1" as="geometry"><Array as="points">${bends}</Array></mxGeometry></mxCell>`,
        );
        if (link.label !== undefined && link.labelAt !== null) {
            cells.push(cell(
                `t${i}`,
                escape(link.label),
                `text;html=1;${font}fontSize=11;fontColor=${palette.muted};align=center;verticalAlign=middle;labelBackgroundColor=${palette.background};`,
                "1",
                link.labelAt,
            ));
        }
    });

    return `<mxfile host="portfolio-diagrams"><diagram id="${name}" name="${name}"><mxGraphModel dx="0" dy="0" grid="0" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="0" pageScale="1" math="0" shadow="0" background="${palette.background}"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${
        cells.join("")
    }</root></mxGraphModel></diagram></mxfile>\n`;
}
