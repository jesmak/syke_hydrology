import type { LovelaceCardConfig } from "./hass";

/** `full` is the whole card, `line` the reading on one row that opens the whole card. */
export type Layout = "full" | "line";
export const LAYOUTS: Layout[] = ["full", "line"];

export type ChartKind = "average" | "difference";
export const CHARTS: ChartKind[] = ["average", "difference"];

/** `auto` is the sensor's icon, or on the ice the one of what it bears. `custom` is `icon`, and no icon when it is left out. */
export type IconMode = "auto" | "custom";
export const ICON_MODES: IconMode[] = ["auto", "custom"];

/** The chart's height in a sections view's rows, its axis included. On one row the ice's limits would be on each other. */
export const CHART_ROWS = { least: 1, leastIce: 2, most: 8, preferred: 3 };

/** The days a measurement's chart covers back from today and ahead of it. The integration keeps a year of measurements. */
export const DAYS_BACK = { least: 7, most: 365, preferred: 90 };
export const DAYS_AHEAD = { least: 0, most: 365, preferred: 60 };

/** The parts that can be left out: the tiles of a measurement, and the layers and the dates of the ice. */
type Part = "show_tiles" | "show_layers" | "show_season";

export interface SykeCardConfig extends LovelaceCardConfig, Partial<Record<Part, boolean>> {
    entity: string;
    layout?: Layout;
    /** Left out, the measurement's name, or what the ice bears. Only spaces is no title. */
    title?: string;
    /** Left out, `custom` when there is an `icon`, otherwise `auto`. */
    icon_mode?: IconMode;
    icon?: string;
    /** Whether the ice's icon takes the colour of what the ice bears, on by default. */
    icon_color?: boolean;
    /** How a daily measurement is drawn: against its average year, or as its difference from it. */
    chart?: ChartKind;
    /** Left out, 90 and 60, or a snow course's by the season. Not used for the ice. */
    days_back?: number;
    days_ahead?: number;
    chart_rows?: number;
    /** The card's height in pixels, for a dashboard fitted by the pixel. Set in YAML only. */
    height?: number;
}

/** A day as `YYYY-MM-DD`, and a calendar day as `MM-DD`. */
export type Day = string;

/** What the integration's `syke_hydrology/card` command hands over for a measurement sensor or its average. */
export interface MeasurementData {
    kind: "measurement";
    /** The measurement's key, such as `water_level`. */
    measurement: string;
    station: string;
    entity_id: string | null;
    average_entity_id: string | null;
    unit: string | null;
    /** How many days a measurement is shown for before its sensor turns unavailable. */
    window: number;
    /** How many days back a calendar day's average is looked for, for a sum over a period. */
    average_back: number;
    /** The years of the averages, such as "1996–2025". */
    years: string | null;
    /** The past year's measurements, oldest first. */
    points: [Day, number][];
    /** The long-term average of each calendar day. */
    average: Record<string, number>;
}

export interface IceMeasurement {
    day: Day;
    total: number | null;
    clear: number | null;
    snow_ice: number | null;
    snow_on_ice: number | null;
    /** The clear ice and half of the snow ice, 0 for weak ice. */
    bearing: number | null;
    /** Ice in sight but too weak to measure. */
    weak: boolean;
}

export interface IceEvent {
    /** The newest day of the event in the past year. */
    day: Day | null;
    /** Its average day as days from the start of its season. */
    average: number | null;
    /** The month its season starts in: 7 for a freeze-up, 1 for a break-up. */
    season_start: number;
}

/** What the command hands over for any of a station's ice sensors. */
export interface IceData {
    kind: "ice";
    station: string;
    /** False for a station that records only the freeze-up and break-up dates. */
    measures_ice: boolean;
    limits: { walking: number; snowmobile: number; car: number };
    /** How old a measurement may be, in days, before it is called old. */
    max_age: number;
    /** How many days a measurement is shown for. */
    window: number;
    years: string | null;
    /** The measurements from the start of last winter on, oldest first. */
    measurements: IceMeasurement[];
    /** The long-term average bearing thickness of each calendar day. */
    average: Record<string, number>;
    events: Record<string, IceEvent>;
}

export type CardData = MeasurementData | IceData;

export type BearingClass = "does_not_bear" | "walking" | "snowmobile" | "car";

export function iconModeOf(config: Pick<SykeCardConfig, "icon_mode" | "icon">): IconMode {
    return config.icon_mode ?? (config.icon ? "custom" : "auto");
}
