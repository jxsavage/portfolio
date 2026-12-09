import elkBundled from "elkjs/lib/elk.bundled.js";
import type { ELK, ElkExtendedEdge, ElkNode } from "elkjs/lib/elk-api.js";

// elkjs is CommonJS: at run time Deno hands the bundle's constructor over as the default import, but its
// declarations type that import as the whole module, so the constructor is named here (elkjs 0.12.2).
const Elk = elkBundled as unknown as new () => ELK;

export type Kind = "step" | "plain" | "model" | "good" | "warn";

export type Box = {
    readonly id: string;
    readonly title: string;
    readonly sub?: string;
    readonly kind?: Kind;
};

export type Group = {
    readonly id: string;
    readonly title: string;
    readonly children: readonly Box[];
};

export type Link = {
    readonly from: string;
    readonly to: string;
    readonly label?: string;
    readonly dashed?: boolean;
};

export type Diagram = {
    readonly name: string;
    readonly alt: string;
    readonly direction: "RIGHT" | "DOWN";
    readonly nodes: readonly (Box | Group)[];
    readonly links: readonly Link[];
};

export type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Point = { readonly x: number; readonly y: number };

export type Placed = {
    readonly boxes: readonly (Box & { readonly at: Rect; readonly parent: string | null })[];
    readonly groups: readonly (Group & { readonly at: Rect })[];
    readonly links: readonly (Link & {
        readonly points: readonly Point[];
        readonly labelAt: Rect | null;
    })[];
};

const titleWidth = 7.6;
const subWidth = 6.3;

function isGroup(node: Box | Group): node is Group {
    return "children" in node;
}

// Text is measured by character count: the exporter's fonts are not available to ELK, so the boxes carry
// enough padding that a line a few characters wider than the estimate still fits.
function size(box: Box): { width: number; height: number } {
    const subLines = box.sub === undefined ? [] : box.sub.split("\n");
    const width = Math.max(
        box.title.length * titleWidth,
        ...subLines.map((line) => line.length * subWidth),
        96,
    ) + 32;
    const height = 22 + 18 + subLines.length * 16;
    return { width: Math.ceil(width), height };
}

function labelSize(text: string): { width: number; height: number } {
    return { width: Math.ceil(text.length * 6.3) + 10, height: 18 };
}

const options = {
    "elk.algorithm": "layered",
    "elk.edgeRouting": "ORTHOGONAL",
    "elk.hierarchyHandling": "INCLUDE_CHILDREN",
    "elk.layered.spacing.nodeNodeBetweenLayers": "56",
    "elk.spacing.nodeNode": "28",
    "elk.spacing.edgeNode": "18",
    "elk.layered.spacing.edgeNodeBetweenLayers": "26",
    "elk.spacing.edgeEdge": "14",
    "elk.spacing.edgeLabel": "6",
    "elk.edgeLabels.inline": "false",
    "elk.layered.nodePlacement.strategy": "BRANDES_KOEPF",
    "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
    "elk.layered.cycleBreaking.strategy": "MODEL_ORDER",
    "elk.padding": "[top=16,left=16,bottom=16,right=16]",
};

export async function place(diagram: Diagram): Promise<Placed> {
    const children: ElkNode[] = diagram.nodes.map((node) =>
        isGroup(node)
            ? {
                id: node.id,
                // Under INCLUDE_CHILDREN a group takes the root's direction; only its padding is its own.
                layoutOptions: { "elk.padding": "[top=40,left=18,bottom=18,right=18]" },
                // One width per group, so a column of boxes reads as a column.
                children: (() => {
                    const width = Math.max(...node.children.map((child) => size(child).width));
                    return node.children.map((child) => ({ id: child.id, ...size(child), width }));
                })(),
            }
            : { id: node.id, ...size(node) }
    );
    const edges: ElkExtendedEdge[] = diagram.links.map((link, i) => ({
        id: `e${i}`,
        sources: [link.from],
        targets: [link.to],
        labels: link.label === undefined ? [] : [{ text: link.label, ...labelSize(link.label) }],
    }));
    const elk = new Elk();
    const laid = await elk.layout({
        id: "root",
        layoutOptions: { ...options, "elk.direction": diagram.direction },
        children,
        edges,
    });

    const groups: (Group & { at: Rect })[] = [];
    const boxes: (Box & { at: Rect; parent: string | null })[] = [];
    const byId = new Map(diagram.nodes.flatMap((n) => isGroup(n) ? [n, ...n.children] : [n]).map((n) => [n.id, n]));
    for (const top of laid.children ?? []) {
        const source = byId.get(top.id);
        if (source === undefined) throw new Error(`ELK returned an unknown node ${top.id}`);
        const at = { x: top.x ?? 0, y: top.y ?? 0, w: top.width ?? 0, h: top.height ?? 0 };
        if (isGroup(source)) {
            groups.push({ ...source, at });
            for (const child of top.children ?? []) {
                const box = byId.get(child.id);
                if (box === undefined || isGroup(box)) throw new Error(`ELK returned an unknown child ${child.id}`);
                boxes.push({
                    ...box,
                    parent: source.id,
                    at: { x: child.x ?? 0, y: child.y ?? 0, w: child.width ?? 0, h: child.height ?? 0 },
                });
            }
        } else {
            boxes.push({ ...source, parent: null, at });
        }
    }

    const links = diagram.links.map((link, i) => {
        const edge = (laid.edges ?? []).find((e: ElkExtendedEdge) => e.id === `e${i}`);
        const section = edge?.sections?.[0];
        if (edge === undefined || section === undefined) throw new Error(`ELK did not route ${link.from} to ${link.to}`);
        // With INCLUDE_CHILDREN, an edge's coordinates are relative to its container, which ELK reports.
        const container = (edge as ElkExtendedEdge & { container?: string }).container;
        const offset = container === undefined || container === "root"
            ? { x: 0, y: 0 }
            : (() => {
                const g = groups.find((group) => group.id === container);
                return g === undefined ? { x: 0, y: 0 } : { x: g.at.x, y: g.at.y };
            })();
        const shift = (p: { x: number; y: number }): Point => ({ x: p.x + offset.x, y: p.y + offset.y });
        const points = [section.startPoint, ...(section.bendPoints ?? []), section.endPoint].map(shift);
        const label = edge.labels?.[0];
        const labelAt = label === undefined
            ? null
            : {
                x: (label.x ?? 0) + offset.x,
                y: (label.y ?? 0) + offset.y,
                w: label.width ?? 0,
                h: label.height ?? 0,
            };
        return { ...link, points, labelAt };
    });

    return { boxes, groups, links };
}
