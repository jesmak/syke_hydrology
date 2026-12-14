/**
 * The card's height, from its configuration and the kind of its sensor, never from its width or what was measured. It is
 * whole rows of a sections view unless `height` sets it in pixels, and the chart takes what the rows leave over.
 */
import { CHART_ROWS } from "./types";
import type { SykeCardConfig } from "./types";

type Config = Partial<SykeCardConfig>;

/** The parts the card has besides the header and the chart. */
export interface Parts {
    tiles: boolean;
    layers: boolean;
    season: boolean;
    /** Whether the chart is the ice's, which needs more height than the others. */
    ice: boolean;
}

/** A sections view's row and the gap between two, in pixels. */
const ROW = 56;
const ROW_GAP = 8;

/**
 * The parts' heights in pixels, each with the gap before it, as the styles have them. The sides are the padding of a wide
 * card and its border, so a narrow card's chart is a little higher and its rows are the same.
 */
const SIDES = 34;
const HEADER = 48;
const CHART_GAP = 10;
const TILES = 68;
const LAYERS = 36;
const SEASON = 56;

function leastHeight(config: Config, parts: Parts): number {
    return (
        SIDES +
        HEADER +
        CHART_GAP +
        Math.max(config.chart_rows ?? CHART_ROWS.preferred, parts.ice ? CHART_ROWS.leastIce : CHART_ROWS.least) * (ROW + ROW_GAP) -
        ROW_GAP +
        (parts.tiles ? TILES : 0) +
        (parts.layers ? LAYERS : 0) +
        (parts.season ? SEASON : 0)
    );
}

/** The card's rows in a sections view. */
export function rowsOf(config: Config, parts: Parts): number {
    if (config.layout === "line") {
        return 1;
    }
    return Math.ceil((Math.max(config.height ?? 0, leastHeight(config, parts)) + ROW_GAP) / (ROW + ROW_GAP));
}

/** The card's height in pixels: its rows', or outside a sections view its own `height` where that is enough. */
export function heightPx(config: Config, parts: Parts, inSections: boolean): number {
    return config.height && !inSections && config.layout !== "line"
        ? Math.max(config.height, leastHeight(config, parts))
        : rowsOf(config, parts) * (ROW + ROW_GAP) - ROW_GAP;
}

/** Whether an option is left out or a whole number within its limits. */
export function validCount(value: unknown, { least, most }: { least: number; most: number }): boolean {
    return value === undefined || value === null || (Number.isInteger(value) && Number(value) >= least && Number(value) <= most);
}

export function validHeight(height: unknown): boolean {
    return height === undefined || height === null || (typeof height === "number" && Number.isFinite(height) && height > 0);
}

/** The options that no longer set the card's size, each of which a configuration may still have. */
const REMOVED_OPTIONS = ["height_mode", "max_height", "row_step"];

/** The removed options a configuration still has. */
export function removedOptions(config: object): string[] {
    return REMOVED_OPTIONS.filter((name) => name in config);
}
