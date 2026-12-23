/**
 * The snow load card's settings and sensors, and what it works out of the integration's answer: the winters it draws and
 * what the forecast comes to. Loads are in kg/m², which a snow course's millimetres of water are too.
 */
import { winterSpan } from "./charts";
import { daysBetween, winterOf } from "./data";
import type { HomeAssistant, LovelaceCardConfig } from "./hass";
import type { Day, Layout } from "./types";

export interface SnowLoadCardConfig extends LovelaceCardConfig {
    /** A place's snow load sensor. */
    entity: string;
    layout?: Layout;
    /** Left out, the card's own title. Only spaces is none. */
    title?: string;
    /** Left out, a snowflake. An empty one is none. */
    icon?: string;
    /** The place's name. Left out, the name of the sensor's device. */
    name?: string;
    /** A snow course's sensor, whose measurements are drawn beside the load. */
    snow_course_entity?: string;
    /** On unless false. */
    show_earlier_winters?: boolean;
}

export const DEFAULT_ICON = "mdi:snowflake-alert";
/** The winters before this one, each on a lane of its own. */
export const EARLIER_WINTERS = 5;

export type DayLoad = [Day, number];

/** The answer of the integration's `snow_load` command, each list in the order of time. */
export interface SnowLoadData {
    /** The model's days, the forecast's too. */
    days: DayLoad[];
    /** The snow course's measurements over the same winters. Null without a course, or when they can't be read. */
    readings: DayLoad[] | null;
    /** The most ever measured on the course. */
    highest: DayLoad | null;
}

export function showsEarlier(config: SnowLoadCardConfig): boolean {
    return config.show_earlier_winters !== false;
}

/** The card's height in rows of a sections view, of which the earlier winters take two. */
export function rowsOf(config: SnowLoadCardConfig): number {
    return config.layout === "line" ? 1 : showsEarlier(config) ? 7 : 5;
}

function sensorsOf(hass: HomeAssistant, key: string): string[] {
    return Object.values(hass.entities ?? {})
        .filter((entry) => entry?.platform === "syke_hydrology" && entry.translation_key === key)
        .map((entry) => entry!.entity_id)
        .sort();
}

export function snowLoadSensors(hass: HomeAssistant): string[] {
    return sensorsOf(hass, "snow_load");
}

export function snowCourseSensors(hass: HomeAssistant): string[] {
    return sensorsOf(hass, "snow_water_equivalent");
}

/** The name of the entity's device, which is a place or a station. */
export function deviceName(hass: HomeAssistant, entityId: string): string {
    const state = hass.states[entityId];
    return state ? hass.formatEntityName?.(state, [{ type: "device" }]) || String(state.attributes.friendly_name ?? "") : "";
}

/** Whether the load is more than what is written as 0. */
export function isSnow(load: number): boolean {
    return Math.round(load) > 0;
}

/** What is drawn of a winter, from November to the middle of May. */
export interface Winter {
    winter: number;
    /** The model's days, up to today. */
    loads: DayLoad[];
    ahead: DayLoad[];
    readings: DayLoad[];
}

export function winterIn({ days, readings }: SnowLoadData, winter: number, today: Day): Winter {
    const [from, to] = winterSpan(winter);
    const inside = (all: DayLoad[]) => all.filter(([day]) => day >= from && day <= to);
    const drawn = inside(days);
    return {
        winter,
        loads: drawn.filter(([day]) => day <= today),
        ahead: drawn.filter(([day]) => day > today),
        readings: inside(readings ?? []),
    };
}

/** The winter's line: the model's days, or the measurements in a winter from before the integration was there to keep them. */
export function lineOf({ loads, readings }: Winter): DayLoad[] {
    return loads.length ? loads : readings;
}

export function peakOf({ loads, ahead, readings }: Winter): number | undefined {
    const all = [...loads, ...ahead, ...readings].map(([, load]) => load);
    return all.length ? Math.max(...all) : undefined;
}

/** The days of the winter with something to tell of, in the order of time. */
export function daysOf({ loads, ahead, readings }: Winter): Day[] {
    return [...new Set([...loads, ...ahead, ...readings].map(([day]) => day))].sort();
}

/** How far along the winter's span the day is, from 0 to 1. */
export function shareOf(winter: number, day: Day): number {
    const [from, to] = winterSpan(winter);
    return daysBetween(from, day) / daysBetween(from, to);
}

/** The place among the days of the one nearest a point of the winter's span. */
export function nearestTo(days: Day[], winter: number, share: number): number {
    const gap = (index: number) => Math.abs(shareOf(winter, days[index]!) - share);
    return days.reduce((best, _, index) => (gap(index) < gap(best) ? index : best), 0);
}

/** The first of each month inside the span, but the span's own first day. */
export function monthsOf(winter: number): Day[] {
    return [`${winter}-12-01`, ...[1, 2, 3, 4, 5].map((month) => `${winter + 1}-0${month}-01`)];
}

/** The winter's name, such as "26–27". */
export function winterName(winter: number): string {
    return [winter, winter + 1].map((year) => String(year % 100).padStart(2, "0")).join("–");
}

/** The least a load has to grow by for the forecast's highest day to be told rather than its last. */
const GROWS = 3;

/** What the forecast comes to: the most there will be, where it ends up, or that there is no snow in it. */
export interface Forecast {
    kind: "most" | "end" | "none";
    day: Day;
    load: number;
}

export function forecastOf(days: DayLoad[], load: number, today: Day): Forecast | undefined {
    const ahead = days.filter(([day]) => day > today);
    const last = ahead.at(-1);
    if (!last) {
        return undefined;
    }
    const most = ahead.reduce((highest, each) => (each[1] > highest[1] ? each : highest));
    if (most[1] - load >= GROWS) {
        return { kind: "most", day: most[0], load: most[1] };
    }
    return { kind: isSnow(load) || isSnow(most[1]) ? "end" : "none", day: last[0], load: last[1] };
}

/** The course's newest measurement this winter. */
export function latestReading({ readings }: SnowLoadData, today: Day): DayLoad | undefined {
    return readings?.filter(([day]) => winterOf(day) === winterOf(today) && day <= today).at(-1);
}
