/**
 * What the card works out from the integration's data: days and calendar days, a measurement's difference from its
 * average, the ice at a day and the winters the ice is drawn by.
 */
import type { HomeAssistant } from "./hass";
import type { BearingClass, Day, IceData, IceEvent, IceMeasurement, MeasurementData } from "./types";

const DAY_MS = 86_400_000;

/** A winter starts in July, as a freeze-up falls on either side of the new year. */
const WINTER_STARTS = 7;

export function addDays(day: Day, days: number): Day {
    return new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Days from `from` to `to`, negative when `to` is earlier. */
export function daysBetween(from: Day, to: Day): number {
    return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

/** Each time zone's formatter, kept, as it is slow to make and the day is asked at every state change. */
const zones = new Map<string | undefined, Intl.DateTimeFormat>();

/** Today in the server's time zone, as a day more or less decides whether an ice measurement is old. */
export function today(hass: HomeAssistant | undefined, now = new Date()): Day {
    const zone = hass?.config?.time_zone;
    let format = zones.get(zone);
    if (!format) {
        // en-CA writes a date as YYYY-MM-DD.
        format = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
        zones.set(zone, format);
    }
    return format.format(now);
}

/** The average of the day, or of the newest calendar day before it that has one, at most `back` days back. */
export function averageOn(average: Record<string, number>, day: Day, back = 0): number | undefined {
    for (let offset = 0; offset <= back; offset++) {
        const value = average[addDays(day, -offset).slice(5)];
        if (value !== undefined) {
            return value;
        }
    }
    return undefined;
}

/** The longest gap in an average that its line is drawn across. */
const JOINED_GAP = 31;

/**
 * The average of each day from `from` to `to`, for drawing its line. A gap of at most JOINED_GAP days, such as between
 * the clusters of days a snow course's average has around its measurement dates, is joined by a straight line, read
 * from up to a month past either end so a gap at the edge is joined too. A longer gap, such as a surface temperature's
 * under the ice, stays a gap.
 */
export function averageLine(data: MeasurementData, from: Day, to: Day): [Day, number | undefined][] {
    const days: [Day, number | undefined][] = [];
    for (let day = addDays(from, -JOINED_GAP); day <= addDays(to, JOINED_GAP); day = addDays(day, 1)) {
        days.push([day, averageOn(data.average, day, data.average_back)]);
    }
    let previous = -1;
    for (let index = 0; index < days.length; index++) {
        if (days[index][1] === undefined) {
            continue;
        }
        if (previous >= 0 && index - previous > 1 && index - previous <= JOINED_GAP + 1) {
            const start = days[previous][1] as number;
            const end = days[index][1] as number;
            for (let between = previous + 1; between < index; between++) {
                days[between][1] = start + ((end - start) * (between - previous)) / (index - previous);
            }
        }
        previous = index;
    }
    return days.filter(([day]) => day >= from && day <= to);
}

/** The day's average as the chart draws it, so also on a day in a short gap of the average. */
export function averageAt(data: MeasurementData, day: Day): number | undefined {
    return averageLine(data, day, day)[0][1];
}

/** The measurement's newest point, while its sensor still shows it. */
export function currentPoint(data: MeasurementData, day: Day): [Day, number] | undefined {
    const last = data.points.at(-1);
    return last && daysBetween(last[0], day) <= data.window ? last : undefined;
}

/** The newest point's difference from the average of its day. */
export function difference(data: MeasurementData, point: [Day, number]): number | undefined {
    const average = averageAt(data, point[0]);
    return average === undefined ? undefined : point[1] - average;
}

/**
 * A difference in the unit it reads best in: a water level in metres differs by centimetres, so it is told in them.
 * Returns the value and its unit.
 */
export function differenceIn(unit: string | null, value: number): { value: number; unit: string | null } {
    return unit === "m" ? { value: value * 100, unit: "cm" } : { value, unit };
}

/** The year a winter started in: the winter of a day from July to June. */
export function winterOf(day: Day): number {
    const year = Number(day.slice(0, 4));
    return Number(day.slice(5, 7)) >= WINTER_STARTS ? year : year - 1;
}

/** Whether a day is in the winter that started in July of `winter`. */
function inWinter(day: Day, winter: number): boolean {
    return winterOf(day) === winter;
}

/** An event's average day in the winter that started in July of `winter`. */
export function averageDay(event: IceEvent, winter: number): Day | undefined {
    if (event.average === null) {
        return undefined;
    }
    const year = event.season_start >= WINTER_STARTS ? winter : winter + 1;
    return addDays(`${year}-${String(event.season_start).padStart(2, "0")}-01`, event.average);
}

export function bearingClass(thickness: number, limits: IceData["limits"]): BearingClass {
    if (thickness >= limits.car) {
        return "car";
    }
    if (thickness >= limits.snowmobile) {
        return "snowmobile";
    }
    return thickness >= limits.walking ? "walking" : "does_not_bear";
}

export interface IceNow {
    measurement: IceMeasurement;
    /** Days since it was measured. */
    age: number;
    old: boolean;
    bearing: number;
    bearingClass: BearingClass;
}

/** The newest ice measurement on the day, while the station's sensors still show it, as they do for `window` days. */
export function iceOn(data: IceData, day: Day): IceNow | undefined {
    const measurement = data.measurements.filter((m) => m.day <= day).at(-1);
    if (!measurement || measurement.bearing === null || daysBetween(measurement.day, day) > data.window) {
        return undefined;
    }
    const age = daysBetween(measurement.day, day);
    return {
        measurement,
        age,
        old: age > data.max_age,
        bearing: measurement.bearing,
        bearingClass: bearingClass(measurement.bearing, data.limits),
    };
}

/** The bearing thickness of each of the winter's measurements, oldest first. */
export function winterBearings(data: IceData, winter: number): [Day, number][] {
    return data.measurements
        .filter((m) => m.bearing !== null && inWinter(m.day, winter))
        .map((m): [Day, number] => [m.day, m.bearing as number]);
}

/**
 * Last winter's measurements, moved a year on to the days of this winter, by the day they are drawn on. Shown while
 * this winter has no measurement by the day, so the coming winter can be compared with the last. Empty otherwise.
 */
export function lastWinter(data: IceData, winter: number, day: Day): Map<Day, IceMeasurement> {
    if (data.measurements.some((m) => m.day <= day && inWinter(m.day, winter))) {
        return new Map();
    }
    return new Map(data.measurements.filter((m) => m.bearing !== null && inWinter(m.day, winter - 1)).map((m) => [aYearOn(m.day), m]));
}

/** The same calendar day a year on. 29 February, which the next year has no day for, is the 28th. */
export function aYearOn(day: Day): Day {
    const moved = `${Number(day.slice(0, 4)) + 1}${day.slice(4)}`;
    return moved.endsWith("-02-29") ? moved.replace(/29$/, "28") : moved;
}

/** The event's day when it happened in the winter. */
export function eventIn(event: IceEvent | undefined, winter: number): Day | undefined {
    return event?.day && inWinter(event.day, winter) ? event.day : undefined;
}

/** The measurement that comes a few times a winter, which is drawn over a winter or two. */
export const SNOW_COURSE = "snow_water_equivalent";

/**
 * The days a snow course is drawn over, which always have a winter in them. Until the end of September they are
 * the past winter's from November on, with today near the right edge once the winter is over. Through the autumn they
 * reach further ahead, until at the new year two months of the coming winter's average show beside the past winter's
 * measurements. During January the past winter makes way for the new one.
 */
export function snowSpan(day: Day): [Day, Day] {
    const year = Number(day.slice(0, 4));
    const between = (from: Day, to: Day, share: number) => addDays(from, Math.round(share * daysBetween(from, to)));
    const november = `${year - 1}-11-01`;
    const autumn = `${year}-10-01`;
    if (day < `${year}-03-01`) {
        const january = Math.min(1, daysBetween(`${year}-01-01`, day) / 31);
        return [between(`${year - 1}-01-15`, november, january), addDays(day, 60)];
    }
    if (day < autumn) {
        const soon = addDays(day, 10);
        const may = `${year}-05-15`;
        return [november, soon > may ? soon : may];
    }
    const share = daysBetween(autumn, day) / daysBetween(autumn, `${year + 1}-01-01`);
    return [between(november, `${year}-01-15`, share), addDays(day, 10 + Math.round(50 * share))];
}

/** The measurements with a new value every day. Of the others, a change over a week says nothing. */
const DAILY = ["water_level", "discharge", "surface_temperature", "areal_snow_water_equivalent"];

export function isDaily(data: MeasurementData): boolean {
    return DAILY.includes(data.measurement);
}

/** How far from the day asked for a measurement may be, when that day itself has none. */
const NEAR_DAYS = 3;

/** The measured value nearest to the day, at most NEAR_DAYS from it. */
export function valueNear(data: MeasurementData, day: Day): number | undefined {
    let best: { value: number; away: number } | undefined;
    for (const [measured, value] of data.points) {
        const away = Math.abs(daysBetween(measured, day));
        if (away <= NEAR_DAYS && (!best || away < best.away)) {
            best = { value, away };
        }
    }
    return best?.value;
}

/** What the point has changed in seven days, when the day a week before it was measured. */
export function weekChange(data: MeasurementData, point: [Day, number]): number | undefined {
    const day = addDays(point[0], -7);
    const before = data.points.find(([measured]) => measured === day);
    return before && point[1] - before[1];
}

/** The measurement before the one shown, or the newest when none is shown any more. */
export function previousPoint(data: MeasurementData, shown: [Day, number] | undefined): [Day, number] | undefined {
    return shown ? data.points.filter(([day]) => day < shown[0]).at(-1) : data.points.at(-1);
}

/** The highest of the average's calendar days, as "MM-DD", and its value. */
export function averagePeak(data: MeasurementData): [string, number] | undefined {
    const days = Object.entries(data.average);
    return days.length ? days.reduce((best, each) => (each[1] > best[1] ? each : best)) : undefined;
}

/**
 * Round values between `low` and `high`, about `most` of them at the most: steps of 1, 2 or 5 times a power of ten, and
 * the decimals the step needs.
 */
export function steps(low: number, high: number, most: number): { values: number[]; decimals: number } {
    const raw = (high - low) / Math.max(most, 1) || 1;
    const magnitude = 10 ** Math.floor(Math.log10(raw));
    const step = ([1, 2, 5, 10].find((nice) => nice * magnitude >= raw - 1e-12) ?? 10) * magnitude;
    const values: number[] = [];
    for (let index = Math.ceil(low / step - 1e-9); index <= high / step + 1e-9; index++) {
        // A zero worked out from a negative start would print as -0.
        values.push(Number((index * step).toFixed(10)) || 0);
    }
    return { values, decimals: Math.max(0, -Math.floor(Math.log10(step) + 1e-9)) };
}
