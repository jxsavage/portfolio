export type Screenshot = {
    readonly file: string;
    readonly alt: string;
    readonly caption: string;
    readonly width: number;
    readonly height: number;
};

// Each `file` is a WebP under static/images/, under 500 KB.
export const rustvaleScreenshots: readonly Screenshot[] = [
    {
        file: "rustvale/creek-eye.webp",
        alt: "A creek running between steep, plant-covered rock banks under a forest canopy.",
        caption: "A creek cut by world generation, seen from eye height.",
        width: 960,
        height: 500,
    },
    {
        file: "rustvale/creek-bank.webp",
        alt: "Looking up a rocky creek bank covered in broad-leaved plants, with tall trees and sky above.",
        caption: "A creek bank: rock voxels, ground cover and trees from the biome's scatter.",
        width: 1280,
        height: 716,
    },
    {
        file: "rustvale/hillside-forest.webp",
        alt: "A grassy clearing with boulders and young trees in front of a tall earth cliff.",
        caption: "A clearing below an earth cliff.",
        width: 1280,
        height: 716,
    },
    {
        file: "rustvale/waterfall.webp",
        alt: "A waterfall dropping between pale rock walls, with a small robot standing on a ledge.",
        caption: "Water falling through a gap in layered rock.",
        width: 960,
        height: 500,
    },
    {
        file: "rustvale/karst-above.webp",
        alt: "An aerial view of layered limestone terraces, grassland and distant red rock spires.",
        caption: "From above: the loaded area at full voxel detail, with far land drawn at lower detail beyond it.",
        width: 1282,
        height: 716,
    },
];

export const vehicleApp: readonly Screenshot[] = [
    {
        file: "vehicle/app-drive.webp",
        alt: "A tablet screen showing a check-engine banner, speed, engine speed, coolant and battery tiles, and five-minute charts.",
        caption: "Drive: the warning light, live values and the last five minutes at a glance.",
        width: 1340,
        height: 800,
    },
    {
        file: "vehicle/app-codes.webp",
        alt: "A tablet screen listing stored, pending and permanent trouble codes, with the freeze frame recorded when the code set.",
        caption: "Codes: stored, pending and permanent, each named, with the freeze frame captured when it set.",
        width: 1340,
        height: 800,
    },
    {
        file: "vehicle/app-readiness.webp",
        alt: "A tablet screen listing readiness monitors and on-board self-test results, with failing tests explained.",
        caption: "Readiness: whether the car would pass an emissions test, and each self-test decoded and explained.",
        width: 1340,
        height: 800,
    },
    {
        file: "vehicle/app-egr.webp",
        alt: "A chart of the EGR self-test's value falling drive by drive until it crosses its minimum.",
        caption: "A self-test's result, drive by drive, crossing its limit.",
        width: 1340,
        height: 800,
    },
    {
        file: "vehicle/app-sessions.webp",
        alt: "A tablet screen listing drives and a shop visit, with one drive's duration, distance, hottest coolant and new codes.",
        caption: "Sessions: each drive and shop visit, with what changed in it.",
        width: 1340,
        height: 800,
    },
];

export const vehicleHardware: readonly Screenshot[] = [
    {
        file: "vehicle/board-b-top.webp",
        alt: "A rendered four-layer circuit board with a radio module, a USB-C port, a memory-card slot, CAN and K-line transceivers and a labelled row of OBD pins.",
        caption: "Revision B, 100 × 54 mm, rendered from its design files. It replaces the store-bought adapter; it has not been ordered.",
        width: 1600,
        height: 891,
    },
    {
        file: "vehicle/case-b-exploded.webp",
        alt: "An exploded view of a printed case: a lid, the circuit board, and a base with mounting tabs.",
        caption: "Its case, generated from the same dimensions; the in-car copy prints in ASA.",
        width: 701,
        height: 585,
    },
];
