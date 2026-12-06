export type Screenshot = {
    readonly file: string;
    readonly alt: string;
    readonly caption: string;
    readonly width: number;
    readonly height: number;
};

// Each `file` names a WebP in static/images/rustvale/; see the README there for the size limit.
export const rustvaleScreenshots: readonly Screenshot[] = [];
