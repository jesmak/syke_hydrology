/**
 * A dashboard card for the snow load at a place: this winter's days and the forecast of Syke's snow model on a chart, with
 * a snow course's measurements beside them, and the earlier winters each on a lane of its own on the same time axis. The
 * line layout is the load on one row over a meter, which opens the whole card over itself.
 */
import { LitElement, html, nothing, svg } from "lit";
import type { PropertyValues, SVGTemplateResult, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { CARD_VERSION } from "./const";
import { daysBetween, steps, today, winterOf } from "./data";
import { formatDay, formatFullDay, formatNumber, languageOf } from "./format";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { idsInfo, lineRest, measureLine, nothingToShow, placeDialog, problem } from "./look";
import type { LineFit } from "./look";
import {
    DEFAULT_ICON,
    EARLIER_WINTERS,
    daysOf,
    deviceName,
    forecastOf,
    isSnow,
    latestReading,
    lineOf,
    monthsOf,
    nearestTo,
    peakOf,
    rowsOf,
    shareOf,
    showsEarlier,
    snowLoadSensors,
    winterIn,
    winterName,
} from "./snow-load";
import type { DayLoad, Forecast, SnowLoadCardConfig, SnowLoadData, Winter } from "./snow-load";
import "./snow-load-editor";
import { styles } from "./snow-load-styles";
import { LAYOUTS } from "./types";
import type { Day } from "./types";

/** A day of a winter's chart. This winter's chart can be drawing the last winter, which has a lane of its own too. */
interface Pointed {
    chart: number;
    index: number;
}

const RETRY_MS = 60_000;

/** The options that are the line's own, not the whole card's that it opens. */
const LINE_OPTIONS = ["layout", "grid_options", "layout_options", "visibility"];

/** Syke's page of its snow maps, the snow load's among them. */
const SNOW_MAP = "https://www.vesi.fi/lumitilanne/";

const LANE = 22;
/** What the lines keep from the top of the big chart, where its legend is, and of a lane, and from the bottom. */
const TOP = 26;
const LANE_TOP = 3;
const FOOT = 4;
/** The least the scales of the big chart and the lanes reach to, in kg/m², so a light snow looks light. */
const LEAST_TOP = 60;
const LEAST_LANE_TOP = 80;
/** The least between two of the scale's lines, in pixels. */
const LINE_GAP = 30;
/** What the line's meter reaches to, in kg/m², unless something on it is more. */
const METER = 250;
/** How old a measurement is still marked on the meter, which has no room to tell its day. */
const MARKED_DAYS = 60;
/** How far the line's popup is from the line and from the window's edges, in pixels. */
const TIP_GAP = 6;
const TIP_EDGE = 8;

export class SykeSnowLoadCard extends LitElement {
    static styles = styles;

    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Home Assistant sets "grid" in a sections view, where the card fills its rows. */
    @property({ attribute: false }) public layout?: string;

    @state() private config?: SnowLoadCardConfig;
    @state() private data?: SnowLoadData;
    /** Why the last read failed: the sensor isn't a snow load, or the integration didn't answer. */
    @state() private failed?: "wrong" | "unavailable";
    /** The big chart's inside, in pixels. */
    @state() private size = { width: 0, height: 0 };
    @state() private pointed?: Pointed;
    @state() private lineFit: LineFit = { rest: "words", label: true };

    private day: Day = "";
    private winters = new Map<number, Winter>();
    /** What the data was read for, so it is read again only when something of it has changed. */
    private readFor?: string;
    private retry?: number;
    private observed?: Element;
    private inner?: SykeSnowLoadCard;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measure());

    public static getConfigElement(): HTMLElement {
        return document.createElement("syke-snow-load-card-editor");
    }

    /** Offers the first snow load there is when the card is added from the picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return { entity: hass ? (snowLoadSensors(hass)[0] ?? "") : "" };
    }

    public setConfig(config: SnowLoadCardConfig): void {
        const fail = (key: string) => {
            throw new Error(translate(browserLanguage(), key));
        };
        if ([config.entity, config.snow_course_entity].some((entity) => entity != null && typeof entity !== "string")) {
            fail("snow_load.invalid_configuration");
        }
        if (!LAYOUTS.includes(config.layout ?? "full")) {
            fail("error.invalid_layout");
        }
        if (config.show_earlier_winters != null && typeof config.show_earlier_winters !== "boolean") {
            fail("snow_load.invalid_show_earlier_winters");
        }
        if (this.config && config.entity !== this.config.entity) {
            this.data = undefined;
        }
        this.failed = undefined;
        this.pointed = undefined;
        this.readAgain();
        // YAML reads a title such as 2026 as a number.
        const written = (value: unknown) => (value == null ? undefined : String(value));
        this.config = {
            ...config,
            entity: config.entity ?? "",
            title: written(config.title),
            name: written(config.name),
            icon: typeof config.icon === "string" ? config.icon : undefined,
        };
    }

    // ---- The height ----

    private get height(): number {
        return (this.config ? rowsOf(this.config) : 7) * 64 - 8;
    }

    /** In units of 50 px, for a masonry view. */
    public getCardSize(): number {
        return Math.ceil(this.height / 50);
    }

    /** The height follows from what the card shows, so its rows can't be changed. A wider card has a longer chart. */
    public getGridOptions(): Record<string, number> {
        const rows = this.config ? rowsOf(this.config) : 7;
        return { columns: 12, min_columns: this.isLine() ? 6 : 12, rows, min_rows: rows, max_rows: rows };
    }

    private isLine(): boolean {
        return this.config?.layout === "line";
    }

    // ---- The card's life ----

    public connectedCallback(): void {
        super.connectedCallback();
        // Back on the page, such as after a change of view, the size is watched and the data read again.
        this.requestUpdate();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        this.resizes?.disconnect();
        this.observed = undefined;
        this.readAgain();
        this.stopFollowing();
        // Off the page a dialog keeps its open attribute, and would come back open but no longer placed over the card.
        this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]")?.close();
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        const before = changed.get("hass") as HomeAssistant | undefined;
        const { config, hass } = this;
        if (changed.size !== 1 || !before || !hass || !config) {
            return true;
        }
        return (
            [config.entity, config.snow_course_entity ?? ""].some((id) => before.states[id] !== hass.states[id]) ||
            today(hass) !== this.day ||
            // The names come from the registry, by a function the frontend builds a moment after it.
            before.entities !== hass.entities ||
            before.formatEntityName !== hass.formatEntityName ||
            before.locale !== hass.locale ||
            before.language !== hass.language
        );
    }

    protected willUpdate(changed: PropertyValues): void {
        if (changed.size === 1 && changed.has("pointed")) {
            return;
        }
        this.day = today(this.hass);
        const data = this.data ?? { days: [], readings: null, highest: null };
        // Without a load for today the model hasn't been read lately, and its forecast is no longer one.
        const known = this.load === undefined ? { ...data, days: data.days.filter(([day]) => day <= this.day) } : data;
        this.winters = new Map([this.winter, ...this.earlier].map((winter) => [winter, winterIn(known, winter, this.day)]));
    }

    protected updated(changed: PropertyValues): void {
        if (this.inner && changed.has("hass")) {
            this.inner.hass = this.hass;
        }
        void this.read();
        const part = this.renderRoot.querySelector(this.isLine() ? ".look-line" : ".now") ?? undefined;
        if (part !== this.observed) {
            this.resizes?.disconnect();
            if (part) {
                this.resizes?.observe(part);
            }
            this.observed = part;
        }
        this.measure();
    }

    private measure(): void {
        if (this.isLine()) {
            const fit = measureLine(this.renderRoot, this.lineFit);
            if (fit.rest !== this.lineFit.rest) {
                this.lineFit = fit;
            }
            return;
        }
        const plot = this.renderRoot.querySelector(".now");
        if (plot && (plot.clientWidth !== this.size.width || plot.clientHeight !== this.size.height)) {
            this.size = { width: plot.clientWidth, height: plot.clientHeight };
        }
    }

    /** Reads the winters when a sensor, the day or the settings have changed. What the card has stays when a read fails. */
    private async read(): Promise<void> {
        const { config, hass } = this;
        const place = hass?.states[config?.entity ?? ""];
        if (!this.isConnected || !config || !hass?.callWS || !place || this.retry !== undefined) {
            return;
        }
        const course = config.snow_course_entity;
        const winters = !this.isLine() && showsEarlier(config) ? EARLIER_WINTERS : 0;
        const key = [config.entity, course, winters, this.day, place.last_updated, hass.states[course ?? ""]?.last_updated].join("|");
        if (key === this.readFor) {
            return;
        }
        this.readFor = key;
        try {
            const data = await hass.callWS<SnowLoadData>({
                type: "syke_hydrology/snow_load",
                entity_id: config.entity,
                earlier_winters: winters,
                ...(course ? { snow_course_entity: course } : {}),
            });
            if (key === this.readFor) {
                this.data = data;
                this.failed = undefined;
            }
        } catch (error) {
            if (key !== this.readFor) {
                return;
            }
            this.failed = (error as { code?: string } | undefined)?.code === "not_supported" ? "wrong" : "unavailable";
            this.retry = window.setTimeout(() => {
                this.readAgain();
                this.requestUpdate();
            }, RETRY_MS);
        }
    }

    private readAgain(): void {
        window.clearTimeout(this.retry);
        this.retry = undefined;
        this.readFor = undefined;
    }

    // ---- What is drawn ----

    /** Today's load, which the sensor has as long as the model has been read lately. */
    private get load(): number | undefined {
        const value = Number.parseFloat(this.hass?.states[this.config?.entity ?? ""]?.state ?? "");
        return Number.isFinite(value) ? value : undefined;
    }

    private get winter(): number {
        return winterOf(this.day);
    }

    /** The winters on the lanes, the newest first, whether read yet or not. */
    private get earlier(): number[] {
        return this.config && !this.isLine() && showsEarlier(this.config)
            ? Array.from({ length: EARLIER_WINTERS }, (_, back) => this.winter - 1 - back)
            : [];
    }

    /** The winter a chart draws: its own, but on this winter's chart the last one until this one has snow. */
    private drawnOn(chart: number): Winter {
        const own = this.winters.get(chart)!;
        const last = this.winters.get(chart - 1);
        return chart === this.winter && last && lineOf(last).length && !isSnow(peakOf(own) ?? 0) ? last : own;
    }

    private forecast(load: number): Forecast | undefined {
        return this.data && forecastOf(this.data.days, load, this.day);
    }

    // ---- Texts ----

    /** A text of the card's in the viewer's language. */
    private text(key: string, replacements?: Record<string, string>): string {
        return translate(languageOf(this.hass), `snow_load.${key}`, replacements);
    }

    private number(load: number): string {
        return formatNumber(this.hass, Math.round(load), 0);
    }

    /** What the forecast comes to, `forecast_` in the header and `line_` on the line. */
    private told(where: "forecast" | "line", { kind, day, load }: Forecast): string {
        return this.text(`${where}_${kind}`, { load: this.number(load), date: formatDay(this.hass, day) });
    }

    private get placeName(): string {
        return this.config?.name?.trim() || (this.hass ? deviceName(this.hass, this.config?.entity ?? "") : "");
    }

    private get courseName(): string {
        return this.hass ? deviceName(this.hass, this.config?.snow_course_entity ?? "") : "";
    }

    private courseText(): string {
        const course = this.courseName;
        if (!this.data?.readings) {
            return this.text("course_unknown", { course });
        }
        const latest = latestReading(this.data, this.day);
        return latest
            ? this.text("course_measured", { course, load: this.number(latest[1]), date: formatDay(this.hass, latest[0]) })
            : this.text("course_none", { course });
    }

    // ---- Pointing ----

    /** Changes what is pointed at only when it is something else, as each change draws the card again. */
    private point(to: Pointed | undefined): void {
        if (to?.chart !== this.pointed?.chart || to?.index !== this.pointed?.index) {
            this.pointed = to;
        }
    }

    private readonly pointAt = (event: PointerEvent): void => {
        const target = (event.target as Element).closest<HTMLElement>("[data-winter]");
        if (target) {
            const box = target.getBoundingClientRect();
            this.point(this.nearestOn(Number(target.dataset.winter), (event.clientX - box.left) / box.width));
        }
    };

    private nearestOn(chart: number, share: number): Pointed | undefined {
        const drawn = this.drawnOn(chart);
        const days = daysOf(drawn);
        return days.length ? { chart, index: nearestTo(days, drawn.winter, share) } : undefined;
    }

    private readonly leave = (event: PointerEvent): void => {
        // A touch ends with the finger leaving, so what it showed stays until the next touch.
        if (event.pointerType !== "touch") {
            this.pointed = undefined;
        }
    };

    /** Left and right go through a winter's days, up and down through the winters. */
    private readonly moveAlong = (event: KeyboardEvent): void => {
        if (event.key === "Escape" && this.pointed) {
            // The first press lets go of the day, and only the next one closes a dialog the card is in.
            event.preventDefault();
            this.pointed = undefined;
        }
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[event.key];
        if (!step) {
            return;
        }
        event.preventDefault();
        const { pointed } = this;
        if (!pointed) {
            this.pointed = this.nearestOn(this.winter, shareOf(this.winter, this.day));
            return;
        }
        const drawn = this.drawnOn(pointed.chart);
        const days = daysOf(drawn);
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            const index = pointed.index + step;
            if (days[index]) {
                this.pointed = { chart: pointed.chart, index };
            }
            return;
        }
        const charts = [this.winter, ...this.earlier].filter((chart) => daysOf(this.drawnOn(chart)).length);
        const chart = charts[charts.indexOf(pointed.chart) + step];
        if (chart !== undefined) {
            this.pointed = this.nearestOn(chart, shareOf(drawn.winter, days[pointed.index]!));
        }
    };

    private moreInfo(entityId: string): void {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    // ---- The card ----

    protected render(): TemplateResult | typeof nothing {
        const { config, hass } = this;
        if (!config || !hass) {
            return nothing;
        }
        const line = this.isLine();
        const height = this.layout === "grid" ? "100%" : `${this.height}px`;
        const trouble = this.trouble(config, hass);
        const card = (content: unknown) => html`<ha-card class=${line ? "" : "whole"} style="height: ${height}">${content}</ha-card>`;
        if (!line) {
            return card(trouble ? html`${this.renderOwnHeader(config)}${trouble}` : this.renderWhole(config, hass));
        }
        const { load } = this;
        return html`${card(trouble ?? (this.data && load !== undefined ? this.renderLine(load) : nothing))}
            <dialog
                class="look-dialog"
                aria-label=${config.title?.trim() || this.text("title")}
                @close=${this.wholeClosed}
                @click=${this.wholeClicked}
            ></dialog>`;
    }

    /** Why there is nothing to draw, if there isn't. The line has only today's load, the whole card the days before it too. */
    private trouble(config: SnowLoadCardConfig, hass: HomeAssistant): TemplateResult | undefined {
        const beside = this.isLine();
        if (!config.entity) {
            return problem("setup", this.text("no_entity"), { beside });
        }
        if (!hass.states[config.entity]) {
            return problem("missing", this.text("not_found"), { ids: [config.entity], beside });
        }
        if (this.failed === "wrong") {
            return problem("missing", this.text("wrong_entity"), { ids: [config.entity], beside });
        }
        return (this.failed && !this.data) || (beside && this.load === undefined)
            ? problem("unavailable", this.text("unavailable"), { beside })
            : undefined;
    }

    private renderDisc(icon: string | undefined): TemplateResult | typeof nothing {
        return icon?.trim() ? html`<span class="look-disc"><ha-icon .icon=${icon}></ha-icon></span>` : nothing;
    }

    /** The header over a problem, with only the title and the icon that the settings have, and a dialog's button. */
    private renderOwnHeader(config: SnowLoadCardConfig): TemplateResult | typeof nothing {
        const title = config.title?.trim();
        const [disc, close] = [this.renderDisc(config.icon), this.renderClose()];
        return title || disc !== nothing || close !== nothing
            ? html`<div class="look-header">${disc}<span class="look-title" title=${title ?? nothing}>${title}</span>${close}</div>`
            : nothing;
    }

    /** The close button of the dialog that a line has opened this card in. */
    private renderClose(): TemplateResult | typeof nothing {
        const close = translate(languageOf(this.hass), "card.close");
        return this.hasAttribute("in-dialog")
            ? html`<button class="close" title=${close} aria-label=${close} @click=${() => this.closest("dialog")?.close()}>
                  <ha-icon icon="mdi:close"></ha-icon>
              </button>`
            : nothing;
    }

    private renderWhole(config: SnowLoadCardConfig, hass: HomeAssistant): TemplateResult {
        const { load } = this;
        const title = config.title?.trim() ?? this.text("title");
        const forecast = load === undefined ? undefined : this.forecast(load);
        const told = load === undefined ? this.text("unavailable_now") : forecast && this.told("forecast", forecast);
        const place = this.placeName;
        const sub = [place, told].filter(Boolean).join(" · ");
        return html`<div class="look-header">
                ${this.renderDisc(config.icon ?? DEFAULT_ICON)}
                <span class="look-title" title=${title}>${title}</span>
                ${
                    load === undefined
                        ? nothing
                        : html`<button class="reading" @click=${() => this.moreInfo(config.entity)}>
                              ${this.number(load)}<span class="unit"> kg/m²</span>
                          </button>`
                }
                ${this.renderClose()}
            </div>
            <div class="look-sub" title=${sub}>
                <span class="cut">${place}</span><span class="cut kept">${place && told ? " · " : ""}${told}</span>
            </div>
            ${this.renderWinters()}${this.renderFooter(config, hass)}`;
    }

    private renderWinters(): TemplateResult {
        const { winter } = this;
        return html`<div
            class="winters"
            tabindex="0"
            role="img"
            aria-label=${this.text("winters")}
            @pointerdown=${this.pointAt}
            @pointermove=${this.pointAt}
            @pointerleave=${this.leave}
            @keydown=${this.moveAlong}
            @blur=${() => (this.pointed = undefined)}
        >
            <div class="chart" data-winter=${winter}>
                <div class="now look-plot">${this.size.width ? this.renderNow() : nothing}</div>
                ${this.renderTip(winter)}
            </div>
            <div class="axis">
                ${monthsOf(winter).map((day) => html`<span style="left: ${shareOf(winter, day) * 100}%">${formatDay(this.hass, day)}</span>`)}
            </div>
            ${this.earlier.map((year) => this.renderLane(year))}
        </div>`;
    }

    private path(points: DayLoad[], winter: number, y: (load: number) => number): string {
        const x = (day: Day) => shareOf(winter, day) * this.size.width;
        return points.map(([day, load], index) => `${index ? "L" : "M"}${x(day).toFixed(1)},${y(load).toFixed(1)}`).join("");
    }

    private renderNow(): TemplateResult {
        const { width, height } = this.size;
        const drawn = this.drawnOn(this.winter);
        const { winter, loads, ahead, readings } = drawn;
        if (!daysOf(drawn).length) {
            // Only from the middle of May to the end of October, as the days kept then are outside the chart.
            return this.data ? nothingToShow("mdi:snowflake-off", this.text("chart_empty"), { middle: true }) : html``;
        }
        const ghost = winter !== this.winter;
        const top = Math.max(LEAST_TOP, peakOf(drawn) ?? 0);
        const y = (load: number) => height - FOOT - (load / top) * (height - FOOT - TOP);
        const lines = steps(0, top, (height - FOOT - TOP) / LINE_GAP).values.filter((load) => load > 0);
        const now = shareOf(this.winter, this.day) * width;
        const highest = !ghost && this.data?.highest && this.data.highest[1] <= top ? this.data.highest : undefined;
        const line = this.path(ghost ? lineOf(drawn) : loads, winter, y);
        return html`<svg width=${width} height=${height} aria-hidden="true">
                ${lines.map((load) => svg`<line class="grid" x1="0" x2=${width} y1=${y(load)} y2=${y(load)}></line>`)}
                ${highest ? svg`<line class="highest" x1="0" x2=${width} y1=${y(highest[1])} y2=${y(highest[1])}></line>` : nothing}
                ${now >= 0 && now <= width ? svg`<line class="today" x1=${now} x2=${now} y1="0" y2=${height}></line>` : nothing}
                ${line ? svg`<path class=${ghost ? "ghost" : "load"} d=${line}></path>` : nothing}
                ${ahead.length ? svg`<path class="ahead" d=${this.path([...loads.slice(-1), ...ahead], winter, y)}></path>` : nothing}
                ${
                    ghost
                        ? nothing
                        : readings.map(
                              ([day, load]) =>
                                  svg`<circle class="measured" cx=${shareOf(winter, day) * width} cy=${y(load)} r="4"></circle>`,
                          )
                }
                ${this.renderMark(this.winter, y, height)}
            </svg>
            ${lines.map((load) => html`<span class="look-plate number" style="top: ${y(load) - 7.5}px">${this.number(load)}</span>`)}
            ${
                highest
                    ? html`<span class="look-plate record" style="top: ${y(highest[1]) - 7.5}px"
                          >${this.text("highest_year", { year: highest[0].slice(0, 4) })}</span
                      >`
                    : nothing
            }
            ${
                line || ahead.length
                    ? html`<span class="look-plate look-legend"
                          ><span
                              ><i class="key ${ghost ? "ghost" : ""}"></i>${
                                  ghost ? this.text("last_winter") : this.text("winter", { winter: winterName(winter) })
                              }</span
                          >${ahead.length ? html`<span><i class="key ahead"></i>${this.text("forecast")}</span>` : nothing}</span
                      >`
                    : nothing
            }`;
    }

    private renderLane(winter: number): TemplateResult {
        const { width } = this.size;
        const drawn = this.winters.get(winter)!;
        const top = Math.max(LEAST_LANE_TOP, ...this.earlier.map((year) => peakOf(this.winters.get(year)!) ?? 0));
        const y = (load: number) => LANE - (load / top) * (LANE - LANE_TOP);
        const points = lineOf(drawn);
        const line = this.path(points, winter, y);
        const [first, last] = [points[0], points.at(-1)].map((end) => (end ? (shareOf(winter, end[0]) * width).toFixed(1) : ""));
        const peak = peakOf(drawn);
        return html`<div class="chart" data-winter=${winter}>
            <div class="lane look-plot">
                <svg width=${width} height=${LANE} aria-hidden="true">
                    ${
                        line
                            ? svg`<path class="area" d="${line}L${last},${LANE}L${first},${LANE}Z"></path><path class="earlier" d=${line}></path>`
                            : nothing
                    }
                    ${drawn.readings.map(
                        ([day, load]) => svg`<circle class="measured" cx=${shareOf(winter, day) * width} cy=${y(load)} r="2"></circle>`,
                    )}
                    ${this.renderMark(winter, y, LANE)}
                </svg>
                <span class="look-plate name">${winterName(winter)}</span>
                <span class="look-plate peak">${peak === undefined ? "–" : `${this.number(peak)} kg/m²`}</span>
            </div>
            ${this.renderTip(winter)}
        </div>`;
    }

    /** The day pointed at on the chart, with what is known of it. */
    private pointedOn(chart: number): { winter: number; day: Day; load?: number; ahead?: number; reading?: number } | undefined {
        if (this.pointed?.chart !== chart) {
            return undefined;
        }
        const drawn = this.drawnOn(chart);
        const day = daysOf(drawn)[this.pointed.index];
        const on = (points: DayLoad[]) => points.find(([each]) => each === day)?.[1];
        return day === undefined
            ? undefined
            : { winter: drawn.winter, day, load: on(drawn.loads), ahead: on(drawn.ahead), reading: on(drawn.readings) };
    }

    private renderMark(chart: number, y: (load: number) => number, height: number): SVGTemplateResult | typeof nothing {
        const pointed = this.pointedOn(chart);
        if (!pointed) {
            return nothing;
        }
        const x = shareOf(pointed.winter, pointed.day) * this.size.width;
        const load = pointed.load ?? pointed.ahead ?? pointed.reading ?? 0;
        return svg`<line class="hover" x1=${x} x2=${x} y1="0" y2=${height}></line>
            <circle class="hovered" cx=${x} cy=${y(load)} r=${height === LANE ? 3 : 4.5}></circle>`;
    }

    /** The popup beside the day pointed at on the chart. */
    private renderTip(chart: number): TemplateResult | typeof nothing {
        const pointed = this.pointedOn(chart);
        if (!pointed) {
            return nothing;
        }
        const { winter, day, load, ahead, reading } = pointed;
        const share = shareOf(winter, day);
        const side = share < 0.5 ? `left: calc(${share * 100}% + 10px)` : `right: calc(${(1 - share) * 100}% + 10px)`;
        const lines = [
            load === undefined ? undefined : this.text("tip_load", { load: this.number(load) }),
            ahead === undefined ? undefined : this.text("tip_forecast", { load: this.number(ahead) }),
            reading === undefined ? undefined : this.text("tip_course", { course: this.courseName, load: this.number(reading) }),
        ];
        return html`<div class="look-tip ${chart === this.winter ? "" : "beside"}" style=${side}>
            <b>${formatFullDay(this.hass, day)}</b>${lines.filter(Boolean).map((line) => html`<div>${line}</div>`)}
        </div>`;
    }

    // ---- The footer ----

    private renderFooter(config: SnowLoadCardConfig, hass: HomeAssistant): TemplateResult {
        const { snow_course_entity: course } = config;
        return html`<div class="footer">
            ${course && this.data ? this.renderCourse(hass, course) : nothing}
            <a class="link" href=${SNOW_MAP} target="_blank" rel="noreferrer"
                ><ha-icon icon="mdi:map-outline"></ha-icon><span>${this.text("snow_map")}</span></a
            >
        </div>`;
    }

    private renderCourse(hass: HomeAssistant, entityId: string): TemplateResult {
        if (!hass.states[entityId]) {
            const text = this.text("course_not_found");
            return html`<span class="missing"><span class="pill" title=${text}>${text}</span>${idsInfo([entityId])}</span>`;
        }
        const text = this.courseText();
        return html`<button class="pill" title=${text} @click=${() => this.moreInfo(entityId)}><i class="dot"></i>${text}</button>`;
    }

    // ---- The line ----

    private renderLine(load: number): TemplateResult {
        const { config, data } = this;
        const forecast = this.forecast(load);
        const course = config?.snow_course_entity && this.hass?.states[config.snow_course_entity] ? this.courseText() : undefined;
        const highest = data?.highest;
        const label = [
            config?.title?.trim() || this.text("title"),
            `${this.number(load)} kg/m²`,
            forecast && this.told("line", forecast),
            course,
            highest &&
                this.text("highest", {
                    course: this.courseName,
                    load: this.number(highest[1]),
                    date: formatFullDay(this.hass, highest[0]),
                }),
        ]
            .filter(Boolean)
            .join(", ");
        const change = forecast ? Math.sign(Math.round(forecast.load) - Math.round(load)) : 0;
        const arrow = { "-1": "mdi:arrow-down-thin", "0": "mdi:arrow-right-thin", "1": "mdi:arrow-up-thin" }[String(change)];
        const rest = forecast && {
            long: this.told("line", forecast),
            ...(forecast.kind === "none"
                ? {}
                : { short: `${this.number(forecast.load)} ${formatDay(this.hass, forecast.day)}`, icon: arrow }),
        };
        return html`<div
                class="look-line look-line-inset look-fit-${this.lineFit.rest}"
                role="button"
                tabindex="0"
                aria-haspopup="dialog"
                aria-label=${label}
                @click=${this.openWhole}
                @pointerenter=${this.showLineTip}
                @pointermove=${this.showLineTip}
                @pointerleave=${this.hideLineTip}
                @keydown=${(event: KeyboardEvent) => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        this.openWhole();
                    }
                }}
            >
                ${this.renderDisc(config?.icon ?? DEFAULT_ICON)}
                <div class="metered">
                    <div class="top">
                        <span class="look-line-main">${this.number(load)}<span class="unit"> kg/m²</span></span>
                        ${lineRest(rest ? [rest] : [], this.lineFit)}
                    </div>
                    ${this.renderMeter(load, forecast)}
                </div>
            </div>
            ${this.renderLineTip(load, forecast)}`;
    }

    /** The popup of the line: what each part of its meter is, in the part's own colour. */
    private renderLineTip(load: number, forecast: Forecast | undefined): TemplateResult {
        const { data } = this;
        const latest = data && latestReading(data, this.day);
        const row = (kind: string, name: string, value?: number) =>
            html`<div class="tip-row">
                <i class="swatch ${kind}"></i
                ><span>${name}</span>${value === undefined ? nothing : html`<b>${this.number(value)} kg/m²</b>`}
            </div>`;
        const place = this.placeName;
        return html`<div class="look-tip line-tip" popover="manual" role="tooltip">
            ${place ? html`<div><b>${place}</b></div>` : nothing} ${row("load", this.text("title"), load)}
            ${forecast ? row("ahead", `${this.text("forecast")} ${formatDay(this.hass, forecast.day)}`, forecast.load) : nothing}
            ${
                latest
                    ? row("latest", `${this.courseName} ${formatDay(this.hass, latest[0])}`, latest[1])
                    : this.courseName
                      ? row("latest", this.courseText())
                      : nothing
            }
            ${data?.highest ? row("most", this.text("highest_year", { year: data.highest[0].slice(0, 4) }), data.highest[1]) : nothing}
        </div>`;
    }

    /**
     * Over the line, or under it where there is no room above, and along it with a mouse's pointer. It is in the top layer,
     * where no card clips it. A touch opens the whole card instead.
     */
    private readonly showLineTip = (event: PointerEvent): void => {
        const tip = this.renderRoot.querySelector<HTMLElement>(".line-tip");
        if (!tip || event.pointerType !== "mouse") {
            return;
        }
        tip.togglePopover(true);
        const { offsetWidth: width, offsetHeight: height } = tip;
        const line = (event.currentTarget as HTMLElement).getBoundingClientRect();
        const left = Math.min(event.clientX - width / 2, window.innerWidth - width - TIP_EDGE);
        const above = line.top - TIP_GAP - height;
        tip.style.left = `${Math.max(left, TIP_EDGE)}px`;
        tip.style.top = `${above >= TIP_EDGE ? above : line.bottom + TIP_GAP}px`;
    };

    private readonly hideLineTip = (): void => {
        this.renderRoot.querySelector<HTMLElement>(".line-tip")?.togglePopover(false);
    };

    /** The load and what it is forecast to grow to or melt to, with the course's newest and highest measurements as marks. */
    private renderMeter(load: number, forecast: Forecast | undefined): TemplateResult {
        const { data } = this;
        const next = forecast?.load ?? load;
        const latest = data && latestReading(data, this.day);
        const marked = latest && daysBetween(latest[0], this.day) <= MARKED_DAYS ? latest[1] : undefined;
        const highest = data?.highest?.[1];
        const most = Math.max(METER, load, next, marked ?? 0, highest ?? 0);
        const at = (value: number) => `${((value / most) * 100).toFixed(1)}%`;
        const [low, high] = [Math.min(load, next), Math.max(load, next)];
        const mark = (kind: string, value: number | undefined) =>
            value === undefined ? nothing : html`<i class="mark ${kind}" style="left: calc(${at(value)} - 1px)"></i>`;
        return html`<div class="meter">
            <i class="fill" style="width: ${at(low)}"></i>
            ${high - low >= 1 ? html`<i class="fill ahead" style="left: ${at(low)}; width: ${at(high - low)}"></i>` : nothing}
            ${mark("most", highest)}${mark("latest", marked)}
        </div>`;
    }

    private readonly openWhole = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>(".look-dialog");
        if (!dialog || dialog.open || !this.config) {
            return;
        }
        this.hideLineTip();
        const inner = document.createElement("syke-snow-load-card");
        inner.toggleAttribute("in-dialog", true);
        inner.setConfig(
            Object.fromEntries(Object.entries(this.config).filter(([key]) => !LINE_OPTIONS.includes(key))) as SnowLoadCardConfig,
        );
        inner.hass = this.hass;
        this.inner = inner;
        dialog.replaceChildren(inner);
        dialog.showModal();
        this.place();
        this.dialogResizes?.observe(dialog);
        window.addEventListener("resize", this.place);
        window.addEventListener("scroll", this.place, true);
        void inner.updateComplete.then(this.place);
    };

    /** Over the card, where it stays through scrolls and resizes. */
    private readonly place = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]");
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (dialog && card) {
            placeDialog(dialog, card);
        }
    };

    private readonly dialogResizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(this.place);

    private stopFollowing(): void {
        this.dialogResizes?.disconnect();
        window.removeEventListener("resize", this.place);
        window.removeEventListener("scroll", this.place, true);
    }

    private readonly wholeClosed = (): void => {
        this.stopFollowing();
        this.renderRoot.querySelector(".look-dialog")?.replaceChildren();
        this.inner = undefined;
        this.renderRoot.querySelector<HTMLElement>(".look-line")?.focus();
    };

    /** A tap on the backdrop, outside the dialog's box, closes it. */
    private readonly wholeClicked = (event: MouseEvent): void => {
        const dialog = event.currentTarget as HTMLDialogElement;
        const box = dialog.getBoundingClientRect();
        const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
        if (event.target === dialog && outside) {
            dialog.close();
        }
    };
}

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL: string;
    preview: boolean;
}

if (!customElements.get("syke-snow-load-card")) {
    console.info(
        `%c  SYKE-SNOW-LOAD-CARD \n%c  ${CARD_VERSION}    `,
        "color: orange; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );

    const registry = window as unknown as { customCards?: CardRegistration[] };
    registry.customCards = registry.customCards ?? [];
    registry.customCards.push({
        type: "syke-snow-load-card",
        name: translate(browserLanguage(), "snow_load.name"),
        description: translate(browserLanguage(), "snow_load.description"),
        documentationURL: "https://github.com/jesmak/syke_hydrology#snow-load-card",
        preview: true,
    });
    customElements.define("syke-snow-load-card", SykeSnowLoadCard);
}

declare global {
    interface HTMLElementTagNameMap {
        "syke-snow-load-card": SykeSnowLoadCard;
    }
}
