/**
 * The card's charts, drawn as SVG at the size they are given, in pixels, with the scale's numbers as texts over them: a
 * measurement against its average year, its difference from the average, and a winter of ice or snow.
 */
import { html, nothing, svg } from "lit";
import type { SVGTemplateResult, TemplateResult } from "lit";

import { addDays, averageLine, daysBetween, differenceIn, steps } from "./data";
import type { BearingClass, Day, IceData, MeasurementData } from "./types";

/** The plot's inside, in pixels. */
export interface Size {
    width: number;
    height: number;
}

/** The days a chart covers, from its left edge to its right. */
export interface ChartFrame {
    from: Day;
    days: number;
    width: number;
}

export interface Drawn {
    frame: ChartFrame;
    plot: TemplateResult;
}

/** How the card writes a number with that many decimals, and its sign when asked. */
export type WriteNumber = (value: number, decimals: number, signed?: boolean) => string;

/** The day at an x in the chart, within its days. */
export function dayAt(frame: ChartFrame, x: number): Day {
    return addDays(frame.from, Math.round(Math.min(1, Math.max(0, x / (frame.width || 1))) * frame.days));
}

export function xOf(frame: ChartFrame, day: Day): number {
    return (daysBetween(frame.from, day) / frame.days) * frame.width;
}

/** The colour of each bearing class, which a theme can change. */
export const CLASS_COLORS: Record<BearingClass, string> = {
    does_not_bear: "var(--syke-does-not-bear-color, var(--error-color, #db4437))",
    walking: "var(--syke-walking-color, var(--amber-color, #ffc107))",
    snowmobile: "var(--syke-snowmobile-color, var(--cyan-color, #00bcd4))",
    car: "var(--syke-car-color, var(--green-color, #4caf50))",
};

/** An icon for each bearing class, which the ice's header and its limits on the chart share. */
export const CLASS_ICONS: Record<BearingClass, string> = {
    does_not_bear: "mdi:water-alert",
    walking: "mdi:walk",
    snowmobile: "mdi:snowmobile",
    car: "mdi:car",
};

/** What the lines keep from the plot's edges. The legend is over them. */
const TOP = 28;
const BOTTOM = 8;
/** The least between two of the scale's lines. */
const LINE_GAP = 45;
/** The height of one of the scale's numbers. */
const NUMBER_HEIGHT = 15;
/** The least between two texts on the axis, and from one to the plot's sides. */
const LABEL_GAP = 34;
const LABEL_SIDE = 14;

interface Scale {
    low: number;
    high: number;
    y(value: number): number;
}

function scale(values: number[], height: number): Scale {
    let low = values.length ? Math.min(...values) : 0;
    let high = values.length ? Math.max(...values) : 1;
    // A flat line is drawn in the middle.
    if (high - low < 1e-6) {
        low -= 0.5;
        high += 0.5;
    }
    const inner = Math.max(1, height - TOP - BOTTOM);
    return { low, high, y: (value) => TOP + ((high - value) / (high - low)) * inner };
}

function path(points: [number, number | undefined][]): string {
    let drawn = "";
    let open = false;
    for (const [x, y] of points) {
        if (y === undefined) {
            open = false;
            continue;
        }
        drawn += `${open ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
        open = true;
    }
    return drawn;
}

/** The scale's lines, up to the plot's edges. */
function scaleLines(s: Scale, height: number): { values: number[]; decimals: number } {
    const perPixel = (s.high - s.low) / Math.max(1, height - TOP - BOTTOM);
    return steps(s.low - (BOTTOM - 2) * perPixel, s.high + (TOP - 2) * perPixel, height / LINE_GAP);
}

/** The texts beside the scale's lines, each centred on its line and left out where it would be cut or cover another. */
function plates(marks: { y: number; content: TemplateResult | string }[], height: number): TemplateResult[] {
    const drawn: TemplateResult[] = [];
    let above = -Infinity;
    for (const { y, content } of [...marks].sort((a, b) => a.y - b.y)) {
        const top = y - NUMBER_HEIGHT / 2;
        if (top >= 1 && top + NUMBER_HEIGHT <= height - 1 && top >= above) {
            drawn.push(html`<span class="look-plate number" style="top: ${top.toFixed(1)}px">${content}</span>`);
            above = top + NUMBER_HEIGHT;
        }
    }
    return drawn;
}

const vertical = (kind: string, x: number, height: number) => svg`<line class=${kind} x1=${x} x2=${x} y1="0" y2=${height}></line>`;

function drawing({ width, height }: Size, content: SVGTemplateResult, numbers: TemplateResult[]): TemplateResult {
    return html`<svg width=${width} height=${height} aria-hidden="true">${content}</svg>${numbers}`;
}

/** Measurements further apart than this, such as two winters' of a snow course, aren't joined by a line. */
const JOINED_DAYS = 100;

/** The measured points, with a break where two are too far apart to be joined. */
function joined(points: [Day, number][]): [Day, number | undefined][] {
    return points.flatMap((point, index): [Day, number | undefined][] =>
        index && daysBetween(points[index - 1][0], point[0]) > JOINED_DAYS ? [[point[0], undefined], point] : [point],
    );
}

/**
 * The measurement and its average over the days given, the days ahead of today shaded. With `sparse`, for measurements
 * made now and then, each has a dot and the scale starts at zero.
 */
export function averageChart(
    data: MeasurementData,
    [from, to]: [Day, Day],
    today: Day,
    size: Size,
    number: WriteNumber,
    sparse = false,
): Drawn {
    const { width, height } = size;
    const frame: ChartFrame = { from, days: daysBetween(from, to), width };
    const measured = data.points.filter(([day]) => day >= from && day <= today);
    const average = averageLine(data, from, to);
    const values = [...measured, ...average].map(([, value]) => value).filter((value) => value !== undefined);
    const s = scale([...(sparse ? [0] : []), ...values], height);
    const lines = scaleLines(s, height);
    const now = xOf(frame, today);
    const line = (points: [Day, number | undefined][]) =>
        path(points.map(([day, value]) => [xOf(frame, day), value === undefined ? undefined : s.y(value)]));
    const plot = drawing(
        size,
        svg`<rect class="future" x=${now} y="0" width=${width - now} height=${height}></rect>
            ${lines.values.map((value) => svg`<line class="grid" x1="0" x2=${width} y1=${s.y(value)} y2=${s.y(value)}></line>`)}
            <path class="average" d=${line(average)}></path>
            <path class="measured" d=${line(joined(measured))}></path>
            ${(sparse ? measured : measured.slice(-1)).map(
                ([day, value]) => svg`<circle class="last" cx=${xOf(frame, day)} cy=${s.y(value)} r="3.5"></circle>`,
            )}
            ${vertical("today", now, height)}`,
        plates(
            lines.values.map((value) => ({ y: s.y(value), content: number(value, lines.decimals) })),
            height,
        ),
    );
    return { frame, plot };
}

/** The measurement's difference from its average on each of the days back, as bars around zero. */
export function differenceChart(data: MeasurementData, back: number, today: Day, size: Size, number: WriteNumber): Drawn {
    const { width, height } = size;
    // Half a day more on both sides, so the first and the last bar are whole.
    const from = addDays(today, -back - 1);
    const frame: ChartFrame = { from, days: back + 2, width };
    const averages = new Map(averageLine(data, addDays(from, 1), today));
    const bars: [Day, number][] = [];
    for (const [day, value] of data.points) {
        const average = averages.get(day);
        if (average !== undefined) {
            bars.push([day, differenceIn(data.unit, value - average).value]);
        }
    }
    const s = scale([0, ...bars.map(([, value]) => value)], height);
    const lines = scaleLines(s, height);
    const bar = Math.max((width / frame.days) * 0.8, 0.8);
    const plot = drawing(
        size,
        svg`${lines.values.map(
            (value) => svg`<line class=${value === 0 ? "zero" : "grid"} x1="0" x2=${width} y1=${s.y(value)} y2=${s.y(value)}></line>`,
        )}
            ${bars.map(
                ([day, value]) =>
                    svg`<rect class=${value > 0 ? "bar-above" : "bar-below"} x=${xOf(frame, day) - bar / 2} width=${bar} y=${Math.min(s.y(value), s.y(0))} height=${Math.abs(s.y(value) - s.y(0))}></rect>`,
            )}`,
        plates(
            lines.values.map((value) => ({ y: s.y(value), content: number(value, lines.decimals, true) })),
            height,
        ),
    );
    return { frame, plot };
}

/** The winter is drawn from November to the middle of May. */
export function winterSpan(winter: number): [Day, Day] {
    return [`${winter}-11-01`, `${winter + 1}-05-15`];
}

/** A measured thickness and the day it is drawn on, with its dot's colour. */
export interface WinterPoint {
    day: Day;
    value: number;
    color: string;
}

/** The least the scale reaches to, in centimetres, so a thin ice looks thin. */
const ICE_TOP = 35;

/**
 * A winter's ice against the average, or last winter's as a dotted line while this one has none. It has its bearing
 * limits in place of a scale, and its freeze-up and break-up as lines, the averages of both dashed.
 */
export function winterChart(
    input: {
        winter: number;
        today: Day;
        average: [Day, number][];
        measured: WinterPoint[];
        ghost: WinterPoint[];
        /** Left out for a station that records only the ice's dates. */
        limits?: IceData["limits"];
        events: { kind: string; day: Day | undefined }[];
    },
    size: Size,
    number: WriteNumber,
): Drawn {
    const { width, height } = size;
    const [from, to] = winterSpan(input.winter);
    const frame: ChartFrame = { from, days: daysBetween(from, to), width };
    const inside = (day: Day | undefined): day is Day => day !== undefined && day >= from && day <= to;
    const measured = input.measured.filter(({ day }) => inside(day));
    const ghost = input.ghost.filter(({ day }) => inside(day));
    const given = input.limits;
    const limits = given ? (["walking", "snowmobile", "car"] as const).map((limit) => ({ limit, value: given[limit] })) : [];
    const values = [...limits, ...measured, ...ghost].map(({ value }) => value);
    const s = scale([0, ICE_TOP, ...values, ...input.average.map(([, value]) => value)], height);
    const line = (points: WinterPoint[]) => path(points.map(({ day, value }) => [xOf(frame, day), s.y(value)]));
    const plot = drawing(
        size,
        svg`${limits.map(
            ({ limit, value }) =>
                svg`<line class="limit" style="stroke: ${CLASS_COLORS[limit]}" x1="0" x2=${width} y1=${s.y(value)} y2=${s.y(value)}></line>`,
        )}
            ${input.events.map(({ kind, day }) => (inside(day) ? vertical(kind, xOf(frame, day), height) : nothing))}
            <path class="average" d=${path(input.average.map(([day, value]) => [xOf(frame, day), s.y(value)]))}></path>
            <path class="ghost" d=${line(ghost)}></path>
            <path class="measured" d=${line(measured)}></path>
            ${measured.map(
                ({ day, value, color }) =>
                    svg`<circle class="point" cx=${xOf(frame, day)} cy=${s.y(value)} r="4" style="fill: ${color}"></circle>`,
            )}
            ${inside(input.today) ? vertical("today", xOf(frame, input.today), height) : nothing}`,
        plates(
            limits.map(({ limit, value }) => ({
                y: s.y(value),
                content: html`<ha-icon .icon=${CLASS_ICONS[limit]} style="color: ${CLASS_COLORS[limit]}"></ha-icon>${number(value, 0)}`,
            })),
            height,
        ),
    );
    return { frame, plot };
}

/** A chart of at most this many days has its days on the axis, as it may have no month's first in it. */
const SHORT_DAYS = 75;

/** The axis's texts: today where it fits, and the first of each month, or of as many as fit, or on a short chart days. */
export function axis(frame: ChartFrame, today: Day, texts: { day: (day: Day) => string; today: string }): TemplateResult[] {
    const fits = (x: number) => x >= LABEL_SIDE && x <= frame.width - LABEL_SIDE;
    const dayWidth = frame.width / frame.days;
    const short = frame.days <= SHORT_DAYS;
    const step = short
        ? ([1, 2, 7, 14].find((days) => days * dayWidth >= LABEL_GAP) ?? 28)
        : ([1, 2, 3].find((months) => months * 30 * dayWidth >= LABEL_GAP) ?? 6);
    // Days are counted from today, so today is one of them.
    const marked = (day: Day) =>
        short ? daysBetween(today, day) % step === 0 && day !== today : day.endsWith("-01") && (Number(day.slice(5, 7)) - 1) % step === 0;
    const marks: { x: number; text: string; now?: boolean }[] = [];
    for (let offset = 0; offset <= frame.days; offset++) {
        const day = addDays(frame.from, offset);
        if (marked(day) && fits(xOf(frame, day))) {
            marks.push({ x: xOf(frame, day), text: texts.day(day) });
        }
    }
    const now = xOf(frame, today);
    if (fits(now) && marks.every(({ x }) => Math.abs(x - now) >= LABEL_GAP)) {
        marks.push({ x: now, text: texts.today, now: true });
    }
    return marks.map(({ x, text, now: isNow }) => html`<span class=${isNow ? "now" : ""} style="left: ${x.toFixed(1)}px">${text}</span>`);
}
