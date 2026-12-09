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

export const vehicleImages: readonly Screenshot[] = [
    {
        file: "vehicle/board-top.webp",
        alt: "A rendered two-layer circuit board with an OBD cable entry, two CAN transceivers, a buck converter and labelled pigtail holes.",
        caption: "The CAN board, 72 × 26 mm, rendered from the generated KiCad project. Designed; fabrication is the next step.",
        width: 1600,
        height: 761,
    },
    {
        file: "vehicle/case-exploded.webp",
        alt: "An exploded view of a two-part printed case with the circuit board between lid and base.",
        caption: "Its case, generated in build123d and sliced for printing; the in-car copy prints in ASA.",
        width: 610,
        height: 655,
    },
    {
        file: "vehicle/app-drive.webp",
        alt: "A tablet screen showing a check-engine banner, speed, engine speed, coolant and battery tiles, and five-minute charts.",
        caption: "The app's drive screen, on demo data.",
        width: 1340,
        height: 800,
    },
    {
        file: "vehicle/app-readiness.webp",
        alt: "A tablet screen listing readiness monitors and Mode $06 test results, with failing tests explained.",
        caption: "Readiness, with each Mode $06 test decoded and explained.",
        width: 1340,
        height: 800,
    },
    {
        file: "vehicle/app-egr.webp",
        alt: "A chart of the EGR monitor's test value falling drive by drive until it crosses its minimum.",
        caption: "The EGR monitor's result, drive by drive, crossing its limit.",
        width: 1340,
        height: 800,
    },
];
