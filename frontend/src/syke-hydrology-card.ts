/**
 * A dashboard card for the SYKE hydrology integration: one measurement of a station against its long-term average, or
 * the station's ice. The line layout is the reading on one row, which opens the whole card over itself.
 *
 * The card's height follows from its configuration and its sensor. Everything but the chart keeps to lines that never
 * wrap, and the chart takes what is left of the rows.
 */
import { LitElement, html, nothing, svg } from "lit";
import type { PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { CLASS_COLORS, CLASS_ICONS, averageChart, axis, dayAt, differenceChart, winterChart, winterSpan, xOf } from "./charts";
import type { ChartFrame, Drawn, WinterPoint } from "./charts";
import { CARD_VERSION } from "./const";
import {
    SNOW_COURSE,
    addDays,
    averageDay,
    averageAt,
    averageOn,
    averagePeak,
    bearingClass,
    currentPoint,
    daysBetween,
    difference,
    differenceIn,
    eventIn,
    iceOn,
    isDaily,
    lastWinter,
    previousPoint,
    snowSpan,
    today,
    valueNear,
    weekChange,
    winterBearings,
    winterOf,
} from "./data";
import type { IceNow } from "./data";
import "./editor";
import { formatDay, formatFullDay, formatNumber, languageOf } from "./format";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { lineRest, measureLine, placeDialog, problem } from "./look";
import type { LineFit, LinePart } from "./look";
import { cardEntities, partsOf, stationEntities, stationSensor } from "./sensors";
import { heightPx, removedOptions, rowsOf, validCount, validHeight } from "./size";
import { styles } from "./styles";
import { CHARTS, CHART_ROWS, DAYS_AHEAD, DAYS_BACK, ICON_MODES, LAYOUTS, iconModeOf } from "./types";
import type { CardData, Day, IceData, IceEvent, MeasurementData, SykeCardConfig } from "./types";

const RETRY_MS = 60_000;

/** The options that are the line's own, not the whole card's that it opens. */
const LINE_OPTIONS = ["layout", "height", "grid_options", "layout_options", "visibility"];

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL: string;
    preview: boolean;
}

/** A chart with its legend, and what pointing at it shows. */
interface Chart extends Drawn {
    legend: TemplateResult;
    /** The days with a measurement, which pointing snaps to on a chart of a few of them. */
    stops?: Day[];
    tip(day: Day): TemplateResult[];
}

/** What the header and the line say of the reading. */
interface Reading {
    icon: TemplateResult;
    /** The colour of what the ice bears, for the icon's disc. */
    color?: string;
    title: string;
    /** The title on the line layout, where it is the reading itself. */
    main: string;
    rest?: LinePart;
    value: TemplateResult;
    /** Beside each other under the title. Where they don't fit, the one that is `kept` is the last to be cut. */
    sub: string[];
    kept: number;
    pill?: string;
    old?: boolean;
    entity?: string;
}

export class SykeHydrologyCard extends LitElement {
    static styles = styles;

    @property({ attribute: false }) public hass?: HomeAssistant;
    @property({ attribute: false }) public layout?: string;
    @state() private config?: SykeCardConfig;
    @state() private data?: CardData;
    /** Why there is no data: the sensor isn't one the card draws, or the integration didn't answer. */
    @state() private error?: "wrong" | "unavailable";
    /** The day of the chart pointed at. */
    @state() private hover?: Day;
    /** The plot's inside, in pixels. */
    @state() private size = { width: 0, height: 0 };
    @state() private lineFit: LineFit = { rest: "words", label: true };

    private chart?: Chart;
    /** What the data was fetched for, so it is fetched again only when the station's sensors change. */
    private fetchedFor?: string;
    /** The day the card was last drawn on. */
    private drawnDay?: Day;
    private retry?: number;
    /** Failed fetches in a row. */
    @state() private failures = 0;
    private observed?: Element;
    private inner?: SykeHydrologyCard;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measure());

    public static getConfigElement(): HTMLElement {
        return document.createElement("syke-hydrology-card-editor");
    }

    /** Offers the first measurement of the integration when the card is added from the picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return { entity: (hass ? cardEntities(hass)[0] : undefined) ?? "" };
    }

    public setConfig(config: SykeCardConfig): void {
        const fail = (key: string, replacements?: Record<string, string>) => {
            throw new Error(translate(browserLanguage(), `error.${key}`, replacements));
        };
        if (config.entity != null && typeof config.entity !== "string") {
            fail("invalid_configuration");
        }
        if (config.icon_color != null && typeof config.icon_color !== "boolean") {
            fail("invalid_icon_color");
        }
        const removed = removedOptions(config);
        if (removed.length) {
            fail("removed_options", { options: removed.join(", ") });
        }
        if (!LAYOUTS.includes(config.layout ?? "full")) {
            fail("invalid_layout");
        }
        if (config.icon_mode !== undefined && !ICON_MODES.includes(config.icon_mode)) {
            fail("invalid_icon_mode");
        }
        if (!CHARTS.includes(config.chart ?? "average")) {
            fail("invalid_chart");
        }
        if (!validCount(config.days_back, DAYS_BACK)) {
            fail("invalid_days_back");
        }
        if (!validCount(config.days_ahead, DAYS_AHEAD)) {
            fail("invalid_days_ahead");
        }
        if (!validCount(config.chart_rows, CHART_ROWS)) {
            fail("invalid_chart_rows");
        }
        if (!validHeight(config.height)) {
            fail("invalid_height");
        }
        if (config.entity !== this.config?.entity) {
            this.data = undefined;
            this.error = undefined;
            this.failures = 0;
            this.fetchedFor = undefined;
            this.stopRetry();
        }
        // YAML reads a title such as 2026 as a number.
        this.config = { ...config, title: config.title === undefined || config.title === null ? undefined : String(config.title) };
    }

    // ---- The height ----

    /** In units of 50 px, for a masonry view. */
    public getCardSize(): number {
        return Math.ceil(heightPx(this.config ?? {}, partsOf(this.hass, this.config ?? {}), false) / 50);
    }

    /** The rows follow from the configuration, so a sections view's layout tab can't change them. */
    public getGridOptions(): Record<string, unknown> {
        const rows = rowsOf(this.config ?? {}, partsOf(this.hass, this.config ?? {}));
        return { columns: 12, min_columns: this.isLine() ? 6 : 12, max_columns: 12, rows, min_rows: rows, max_rows: rows };
    }

    // ---- The card's life ----

    public connectedCallback(): void {
        super.connectedCallback();
        // Back on the page, such as after a change of view, the size is watched again.
        if (this.hass) {
            this.requestUpdate();
        }
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        this.resizes?.disconnect();
        this.observed = undefined;
        if (this.retry !== undefined) {
            this.stopRetry();
            this.fetchedFor = undefined;
        }
        this.stopFollowing();
        // Off the page a dialog keeps its open attribute, and would come back open but no longer placed over the card.
        this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]")?.close();
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if ([...changed.keys()].some((key) => key !== "hass") || !this.config) {
            return true;
        }
        const previous = changed.get("hass") as HomeAssistant | undefined;
        return (
            !previous ||
            stationEntities(this.hass, this.config.entity).some((id) => previous.states[id] !== this.hass?.states[id]) ||
            // A new day moves today's line and the measurements' ages, and is when the averages move on.
            today(this.hass) !== this.drawnDay ||
            // The registry names the sensor, and it can come in after the states. The frontend builds the function that
            // reads the name from it a moment later still, so a change of either is drawn.
            previous.entities !== this.hass?.entities ||
            previous.formatEntityName !== this.hass?.formatEntityName ||
            previous.locale !== this.hass?.locale ||
            previous.language !== this.hass?.language
        );
    }

    protected willUpdate(changed: PropertyValues): void {
        if (changed.size === 1 && changed.has("hover")) {
            return;
        }
        this.drawnDay = today(this.hass);
        this.chart = this.data && !this.isLine() && this.size.width && this.size.height ? this.makeChart(this.data) : undefined;
    }

    protected updated(changed: PropertyValues): void {
        super.updated(changed);
        if (this.inner && changed.has("hass")) {
            this.inner.hass = this.hass;
        }
        void this.fetch();
        const part = this.renderRoot.querySelector(this.isLine() ? ".look-line" : ".plot") ?? undefined;
        if (part !== this.observed) {
            this.resizes?.disconnect();
            if (part) {
                this.resizes?.observe(part);
            }
            this.observed = part;
        }
        this.measure();
    }

    private isLine(): boolean {
        return this.config?.layout === "line";
    }

    private measure(): void {
        if (this.isLine()) {
            const fit = measureLine(this.renderRoot, this.lineFit);
            if (fit.rest !== this.lineFit.rest) {
                this.lineFit = fit;
            }
            return;
        }
        const box = this.renderRoot.querySelector(".plot");
        if (box && (box.clientWidth !== this.size.width || box.clientHeight !== this.size.height)) {
            this.size = { width: box.clientWidth, height: box.clientHeight };
        }
    }

    private async fetch(): Promise<void> {
        const hass = this.hass;
        const entity = this.config?.entity;
        const state = entity ? hass?.states[entity] : undefined;
        if (!hass?.callWS || !entity || !state || this.retry !== undefined) {
            return;
        }
        // A new measurement can leave the card's own sensor as it was, such as the ice bearing a car before and after,
        // but it changes another sensor of the station, such as the day the ice was measured.
        const key = [entity, today(hass), ...stationEntities(hass, entity).map((id) => hass.states[id]?.last_updated ?? "")].join("|");
        if (key === this.fetchedFor) {
            return;
        }
        this.fetchedFor = key;
        try {
            const data = await hass.callWS<CardData>({ type: "syke_hydrology/card", entity_id: entity });
            if (key === this.fetchedFor) {
                this.data = data;
                this.error = undefined;
                this.failures = 0;
            }
        } catch (error) {
            if (key !== this.fetchedFor) {
                return;
            }
            this.failures += 1;
            const code = (error as { code?: string })?.code;
            if (code === "not_supported" || code === "not_found") {
                this.error = "wrong";
                return;
            }
            this.error = "unavailable";
            this.retry = window.setTimeout(() => {
                this.retry = undefined;
                this.fetchedFor = undefined;
                this.requestUpdate();
            }, RETRY_MS);
        }
    }

    private stopRetry(): void {
        window.clearTimeout(this.retry);
        this.retry = undefined;
    }

    // ---- Drawing ----

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const { config, data } = this;
        const parts = partsOf(this.hass, config);
        const height = heightPx(config, parts, this.layout === "grid");
        const card = (content: TemplateResult | typeof nothing) => html`<ha-card style="height: ${height}px">${content}</ha-card>`;
        const line = this.isLine();
        const trouble = this.trouble(line);
        const reading = trouble || !data ? undefined : data.kind === "ice" ? this.iceReading(data) : this.measurementReading(data);
        if (line) {
            return html`${card(trouble ?? (reading ? this.line(reading) : nothing))}
                <dialog
                    class="look-dialog"
                    aria-label=${reading?.title || reading?.main || nothing}
                    @close=${this.wholeClosed}
                    @click=${this.wholeClicked}
                ></dialog>`;
        }
        if (trouble) {
            return card(html`<div class="card">${this.ownHeader()} ${trouble}</div>`);
        }
        if (!data || !reading) {
            return card(nothing);
        }
        return card(
            html`<div class="card">
                ${this.header(reading)} ${this.chartPart()}
                ${
                    data.kind === "ice"
                        ? html`${parts.layers ? this.layers(data) : nothing} ${parts.season ? this.season(data) : nothing}`
                        : parts.tiles
                          ? this.tiles(data)
                          : nothing
                }
            </div>`,
        );
    }

    /** Why there is nothing to draw, if there isn't. */
    private trouble(beside: boolean): TemplateResult | undefined {
        const { entity } = this.config!;
        if (!entity) {
            return problem("setup", this.text("common.choose_entity"), { beside });
        }
        if (!this.hass?.states[entity]) {
            return problem("missing", this.text("common.no_entity"), { ids: [entity], beside });
        }
        // Data already drawn is worth more than the news that it couldn't be read again. But the ice may have weakened
        // since, so it is kept over one failure only.
        if (!this.error || (this.data && (this.data.kind !== "ice" || this.failures < 2))) {
            return undefined;
        }
        return this.error === "wrong"
            ? problem("missing", this.text("common.wrong_entity"), { ids: [entity], beside })
            : problem("unavailable", this.text("common.unavailable"), { beside });
    }

    /** The header over a problem, with only the icon and the title that the configuration itself has, and a dialog's button. */
    private ownHeader(): TemplateResult | typeof nothing {
        const { config } = this;
        const icon = config && iconModeOf(config) === "custom" && config.icon;
        const own = this.heading("");
        return icon || own || this.inDialog()
            ? html`<div class="look-header">
                  ${icon ? html`<div class="look-disc"><ha-icon .icon=${icon}></ha-icon></div>` : nothing}
                  <span class="look-title" title=${own || nothing}>${own}</span>
                  ${this.closeButton()}
              </div>`
            : nothing;
    }

    /** Whether this is the whole card in a line's dialog, which then has the dialog's close button in its header. */
    private inDialog(): boolean {
        return this.hasAttribute("in-dialog");
    }

    private closeButton(): TemplateResult | typeof nothing {
        return this.inDialog()
            ? html`<button
                  class="close"
                  title=${this.text("card.close")}
                  aria-label=${this.text("card.close")}
                  @click=${() => this.closest("dialog")?.close()}
              >
                  <ha-icon icon="mdi:close"></ha-icon>
              </button>`
            : nothing;
    }

    private header(reading: Reading): TemplateResult {
        return html`<div class="look-header">
                ${this.disc(reading)}
                <span class="look-title" title=${reading.title}>${reading.title}</span>
                ${this.tappable(reading.entity, "reading", reading.value)} ${this.closeButton()}
            </div>
            <div class="look-sub ${reading.old ? "old" : ""}">
                <div class="told" title=${reading.sub.join(" · ")}>
                    ${reading.sub.map(
                        (text, index) =>
                            html`<span class="cut ${index === reading.kept ? "kept" : ""}">${index ? " · " : ""}${text}</span>`,
                    )}
                </div>
                ${reading.pill ? html`<span class="pill">${reading.pill}</span>` : nothing}
            </div>`;
    }

    private disc(reading: Reading): TemplateResult | typeof nothing {
        const custom = this.config && iconModeOf(this.config) === "custom";
        if (custom && !this.config?.icon) {
            return nothing;
        }
        const color = this.config?.icon_color !== false && reading.color;
        return html`<div class="look-disc" style=${color ? `--look-state: ${color}` : nothing}>
            ${custom ? html`<ha-icon .icon=${this.config?.icon}></ha-icon>` : reading.icon}
        </div>`;
    }

    /** A title of only spaces is none. */
    private heading(byDefault: string): string {
        return this.config?.title ? this.config.title.trim() : byDefault;
    }

    /** A part that stands for a sensor, which a tap opens. */
    private tappable(entity: string | undefined, classes: string, content: TemplateResult): TemplateResult {
        if (!entity) {
            return html`<div class=${classes}>${content}</div>`;
        }
        const open = () => this.moreInfo(entity);
        return html`<div
            class=${classes}
            role="button"
            tabindex="0"
            @click=${open}
            @keydown=${(event: KeyboardEvent) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    open();
                }
            }}
        >
            ${content}
        </div>`;
    }

    private moreInfo(entityId: string): void {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    // ---- A measurement ----

    private measurementReading(data: MeasurementData): Reading {
        const day = today(this.hass);
        const point = currentPoint(data, day);
        const last = data.points.at(-1)?.[0];
        const state = data.entity_id ? this.hass?.states[data.entity_id] : undefined;
        const name = state
            ? this.hass?.formatEntityName?.(state, [{ type: "entity" }]) || String(state.attributes.friendly_name ?? data.measurement)
            : data.measurement;
        const when = point ? this.day(point[0]) : last ? this.text("card.measured", { day: this.fullDay(last) }) : "";
        const pill = point && this.againstAverage(data, point);
        // Between a snow course's winters the line has no reading, so it tells when the last one was.
        const rest: LinePart | undefined = pill
            ? { long: pill, short: this.differenceOf(data, point)?.signed, icon: "mdi:chart-line-variant" }
            : !point && last
              ? { long: when, short: this.day(last), icon: "mdi:calendar" }
              : undefined;
        return {
            icon: html`<ha-state-icon .hass=${this.hass} .stateObj=${state}></ha-state-icon>`,
            title: this.heading(name),
            main: this.withUnit(data, point?.[1]),
            rest,
            value: this.value(data, point?.[1]),
            sub: [data.station, when].filter(Boolean),
            kept: 1,
            pill,
            entity: data.entity_id ?? undefined,
        };
    }

    /** The decimals the measurement's sensor is shown with. */
    private decimals(data: MeasurementData): number {
        const entry = data.entity_id ? this.hass?.entities?.[data.entity_id] : undefined;
        if (typeof entry?.display_precision === "number") {
            return entry.display_precision;
        }
        return data.unit === "m" ? 2 : data.unit === "cm" || data.unit === "mm" ? 0 : 1;
    }

    private value(data: MeasurementData, value: number | undefined): TemplateResult {
        const unit = data.unit ?? "";
        return html`${value === undefined ? "–" : this.number(value, this.decimals(data))} <span class="unit">${unit}</span>`;
    }

    private withUnit(data: MeasurementData, value: number | undefined): string {
        return `${value === undefined ? "–" : this.number(value, this.decimals(data))} ${data.unit ?? ""}`.trim();
    }

    /** An amount the measurement differs by, in the unit it reads best in, and rounded as it is written. */
    private amount(data: MeasurementData, value: number): { value: number; decimals: number; unit: string } {
        const shown = differenceIn(data.unit, value);
        const decimals = shown.unit === "cm" || shown.unit === "mm" ? 0 : this.decimals(data);
        return { value: Number(shown.value.toFixed(decimals)), decimals, unit: shown.unit ?? "" };
    }

    private differenceOf(data: MeasurementData, point: [Day, number]): { value: number; plain: string; signed: string } | undefined {
        const raw = difference(data, point);
        if (raw === undefined) {
            return undefined;
        }
        const { value, decimals, unit } = this.amount(data, raw);
        return {
            value,
            plain: `${this.number(Math.abs(value), decimals)} ${unit}`.trim(),
            signed: `${this.number(value, decimals, true)} ${unit}`.trim(),
        };
    }

    private againstAverage(data: MeasurementData, point: [Day, number]): string | undefined {
        const found = this.differenceOf(data, point);
        if (!found) {
            return undefined;
        }
        return found.value === 0
            ? this.text("card.at_average")
            : this.text(found.value > 0 ? "card.above" : "card.below", { value: found.plain });
    }

    /**
     * The average of the reading's day, and for a daily measurement its change over a week and the value a year ago. The
     * others are measured too seldom for those, so they have the measurement before and the average year's peak.
     */
    private tiles(data: MeasurementData): TemplateResult {
        const day = today(this.hass);
        const point = currentPoint(data, day);
        const at = point?.[0] ?? day;
        const tile = (name: string, value: TemplateResult, title = name) =>
            html`<div class="tile" title=${title}>
                <span class="cut">${name}</span>
                <div class="tile-value cut">${value}</div>
            </div>`;
        const average = averageAt(data, at);
        const tiles = [tile(this.text("tile.average"), this.value(data, average))];
        if (isDaily(data)) {
            const change = point && weekChange(data, point);
            const amount = change === undefined ? undefined : this.amount(data, change);
            const unit = amount?.unit ?? this.amount(data, 0).unit;
            tiles.push(
                tile(
                    this.text("tile.week"),
                    html`${amount ? this.number(amount.value, amount.decimals, true) : "–"} <span class="unit">${unit}</span>`,
                ),
                tile(this.text("tile.year_ago"), this.value(data, valueNear(data, addDays(at, -365)))),
            );
        } else {
            const previous = previousPoint(data, point);
            const peak = averagePeak(data);
            const peakDay = peak ? this.day(`2000-${peak[0]}`) : "";
            const name = this.text("tile.previous");
            tiles.push(
                tile(name, this.value(data, previous?.[1]), previous ? `${name} ${this.fullDay(previous[0])}` : name),
                tile(
                    this.text("tile.peak", { day: peakDay }).trim(),
                    this.value(data, peak?.[1]),
                    this.text("tile.peak_long", { day: peakDay }).trim(),
                ),
            );
        }
        return html`<div class="tiles">${tiles}</div>`;
    }

    // ---- The ice ----

    private iceReading(data: IceData): Reading {
        const entity = this.config?.entity ?? "";
        const bearing = stationSensor(this.hass, entity, "ice_bearing") ?? entity;
        const day = today(this.hass);
        const now = iceOn(data, day);
        if (!now) {
            return this.noIce(data, bearing);
        }
        const { measurement, old } = now;
        const name = this.bears(now);
        const age = this.ago(now.age);
        const thickness = `${this.number(now.bearing, 0)} cm`;
        const own = this.config?.title !== undefined && this.config.title !== "";
        const when = `${this.day(measurement.day)}, ${age}`;
        // With a title of the user's own, what the ice bears is told under it.
        const sub = old
            ? [this.text("ice.may_have_weakened", { age }), ...(own ? [name] : [])]
            : [own ? name : data.station, when].filter(Boolean);
        return {
            icon: html`<ha-icon .icon=${CLASS_ICONS[now.bearingClass]}></ha-icon>`,
            color: old ? "var(--syke-old)" : CLASS_COLORS[now.bearingClass],
            title: this.heading(name),
            main: name,
            rest: {
                long: `${thickness} · ${age}`,
                // Of an old measurement the age tells more than the thickness.
                ...(old
                    ? { short: age, icon: "mdi:clock-alert-outline", tone: "old" }
                    : { short: thickness, icon: "mdi:arrow-collapse-down" }),
            },
            value: html`${this.number(now.bearing, 0)} <span class="unit">cm</span>`,
            sub,
            kept: old ? 0 : 1,
            old,
            entity: bearing,
        };
    }

    private noIce(data: IceData, entity: string): Reading {
        const day = today(this.hass);
        const last = data.measurements.at(-1)?.day;
        const freeze = data.events.freeze_up;
        const average = freeze && averageDay(freeze, winterOf(day));
        const name = this.text(data.measures_ice ? "ice.title" : "ice.dates_only");
        const measured = !data.measures_ice ? "" : last ? this.text("card.measured", { day: this.fullDay(last) }) : this.text("ice.never");
        return {
            icon: html`<ha-icon icon="mdi:snowflake"></ha-icon>`,
            title: this.heading(name),
            main: data.measures_ice ? this.text("ice.no_ice") : name,
            rest:
                average && average >= day
                    ? { long: this.text("ice.freezes_short", { day: this.day(average) }), short: this.day(average), icon: "mdi:snowflake" }
                    : undefined,
            value: data.measures_ice ? html`<span class="pill">${this.text("ice.no_ice")}</span>` : html``,
            sub: [data.station, measured].filter(Boolean),
            kept: 1,
            entity: data.measures_ice ? entity : undefined,
        };
    }

    /** What the ice bears, or bore when the measurement is old. */
    private bears(now: IceNow): string {
        if (now.measurement.weak) {
            return this.text(now.old ? "ice.weak_old" : "ice.weak");
        }
        return this.text(`ice.${now.old ? "class_old" : "class"}.${now.bearingClass}`);
    }

    private layers(data: IceData): TemplateResult {
        const now = iceOn(data, today(this.hass));
        const measured = now && !now.measurement.weak && now.measurement.clear !== null ? now.measurement : undefined;
        // With a layer left out of the measurement there was none of it.
        const layers: [string, string, number][] = [
            ["snow", "ice.snow", measured?.snow_on_ice ?? 0],
            ["snow-ice", "ice.snow_ice", measured?.snow_ice ?? 0],
            ["clear-ice", "ice.clear_ice", measured?.clear ?? 0],
        ];
        return html`<div class="layers">
            <div class="layer-bar">
                ${measured ? layers.map(([kind, , value]) => html`<div class=${kind} style="flex: ${value} 1 0"></div>`) : nothing}
            </div>
            <div class="layer-names">
                ${layers.map(
                    ([kind, key, value]) =>
                        html`<span><i class=${kind}></i>${this.text(key)} ${measured ? `${this.number(value, 0)} cm` : "–"}</span>`,
                )}
            </div>
        </div>`;
    }

    /** The winter's freeze-up and break-up, each with its day or the average day it is expected on. */
    private season(data: IceData): TemplateResult {
        const day = today(this.hass);
        const winter = winterOf(day);
        const { freeze_up: freeze, break_up: breakUp } = data.events;
        const frozen = eventIn(freeze, winter) !== undefined;
        const row = (kind: "freeze" | "thaw", key: string, event: IceEvent | undefined, waits: boolean) => {
            const happened = eventIn(event, winter);
            const average = event && averageDay(event, winter);
            const last = eventIn(event, winter - 1);
            let told = "–";
            // Last winter's day, after the wait, is the first thing a narrow card has no room for.
            let more = "";
            if (happened) {
                const days = average ? daysBetween(average, happened) : undefined;
                const against =
                    days === undefined
                        ? ""
                        : days === 0
                          ? this.text("ice.on_time")
                          : this.days(days > 0 ? "ice.late" : "ice.early", Math.abs(days));
                told = [this.day(happened), against].filter(Boolean).join(" · ");
            } else if (average) {
                // The break-up's wait says little before the freeze-up, when it is months away.
                const lastTime = last ? this.text("ice.last_time", { day: this.day(last) }) : "";
                told = [this.day(average), waits ? this.until(daysBetween(day, average)) : lastTime].filter(Boolean).join(" · ");
                more = waits && kind === "freeze" && lastTime ? `, ${lastTime}` : "";
            }
            return this.tappable(
                stationSensor(this.hass, this.config?.entity ?? "", kind === "freeze" ? "freeze_up" : "break_up"),
                "date",
                html`<span class="date-name"
                        ><i class="key ${kind} ${happened ? "" : "coming"}"></i
                        >${this.text(`ice.${key}${happened ? "" : "_average"}`)}</span
                    ><span class="cut" title=${told + more}>${told}<span class="more">${more}</span></span>`,
            );
        };
        return html`<div class="season">${row("freeze", "froze", freeze, true)} ${row("thaw", "thawed", breakUp, frozen || !freeze)}</div>`;
    }

    // ---- The chart ----

    private makeChart(data: CardData): Chart {
        const day = today(this.hass);
        if (data.kind === "ice") {
            return this.iceChart(data, day);
        }
        const number = (value: number, decimals: number, signed?: boolean) => this.number(value, decimals, signed);
        const tip = (pointed: Day) => this.measurementTip(data, pointed);
        const snow = data.measurement === SNOW_COURSE;
        const { days_back, days_ahead } = this.config ?? {};
        const back = days_back ?? DAYS_BACK.preferred;
        const ahead = days_ahead ?? DAYS_AHEAD.preferred;
        if (this.config?.chart === "difference" && !snow) {
            const unit = differenceIn(data.unit, 0).unit ?? "";
            return {
                ...differenceChart(data, back, day, this.size, number),
                legend: html`<span>${this.text("card.difference_legend", { unit })}</span>`,
                tip,
            };
        }
        return {
            ...averageChart(
                data,
                // A snow course follows the season until it is given days of its own.
                snow && !days_back && typeof days_ahead !== "number" ? snowSpan(day) : [addDays(day, -back), addDays(day, ahead)],
                day,
                this.size,
                number,
                snow,
            ),
            legend: html`${this.legendKey("", "card.legend_measured")}${this.averageKey(data.years)}`,
            stops: snow ? data.points.map(([measured]) => measured) : undefined,
            tip,
        };
    }

    private iceChart(data: IceData, day: Day): Chart {
        const winter = winterOf(day);
        const ghost = lastWinter(data, winter, day);
        const point = (drawn: Day, bearing: number): WinterPoint => ({
            day: drawn,
            value: bearing,
            color: CLASS_COLORS[bearingClass(bearing, data.limits)],
        });
        const [from, to] = winterSpan(winter);
        const average: [Day, number][] = [];
        for (let each = from; each <= to; each = addDays(each, 1)) {
            const value = averageOn(data.average, each);
            // A day without an average, such as a leap day, is drawn across.
            if (value !== undefined) {
                average.push([each, value]);
            }
        }
        const { freeze_up: freeze, break_up: breakUp } = data.events;
        // The dates' rows under the chart tell what their lines are, so the lines go with them.
        const events = partsOf(this.hass, this.config ?? {}).season
            ? [
                  { kind: "freeze-average", day: freeze && averageDay(freeze, winter) },
                  { kind: "thaw-average", day: breakUp && averageDay(breakUp, winter) },
                  { kind: "freeze", day: eventIn(freeze, winter) },
                  { kind: "thaw", day: eventIn(breakUp, winter) },
              ]
            : [];
        const shown = winterBearings(data, winter)
            .filter(([measured]) => measured <= day)
            .map(([measured, bearing]) => point(measured, bearing));
        return {
            ...winterChart(
                {
                    winter,
                    today: day,
                    average,
                    measured: shown,
                    ghost: [...ghost].map(([drawn, m]) => point(drawn, m.bearing ?? 0)),
                    limits: data.measures_ice ? data.limits : undefined,
                    events,
                },
                this.size,
                (value, decimals) => this.number(value, decimals),
            ),
            legend: data.measures_ice
                ? html`${ghost.size ? this.legendKey("ghost", "card.last_winter") : this.legendKey("", "ice.legend_bearing")}${average.length ? this.averageKey(data.years) : nothing}`
                : html``,
            stops: ghost.size ? [...ghost.keys()] : shown.map((m) => m.day),
            tip: (pointed) => this.iceTip(data, pointed, ghost.get(pointed)?.day),
        };
    }

    private legendKey(kind: string, key: string): TemplateResult {
        return html`<span><i class="key ${kind}"></i>${this.text(key)}</span>`;
    }

    /** The average's years shortened to two digits each: "1996–2025" is 96–25. */
    private averageKey(years: string | null): TemplateResult {
        return html`<span
            ><i class="key average"></i>${
                years
                    ? this.text("card.legend_average", { years: years.replace(/\d{2}(\d{2})/g, "$1") })
                    : this.text("card.legend_average_plain")
            }</span
        >`;
    }

    private chartPart(): TemplateResult {
        const { chart, hover } = this;
        const pointed = chart && hover && hover >= chart.frame.from && hover <= addDays(chart.frame.from, chart.frame.days);
        return html`<div class="chart">
            <div
                class="plot look-plot"
                tabindex="0"
                role="img"
                aria-label=${this.text("tooltip.chart")}
                @pointerdown=${this.pointAt}
                @pointermove=${this.pointAt}
                @pointerleave=${(event: PointerEvent) => {
                    // A touch ends with the finger leaving, so the day it showed stays until the next touch.
                    if (event.pointerType !== "touch") {
                        this.hover = undefined;
                    }
                }}
                @keydown=${this.moveAlong}
                @blur=${() => (this.hover = undefined)}
            >
                ${chart?.plot ?? nothing}
                ${
                    chart && pointed
                        ? html`<svg width=${this.size.width} height=${this.size.height} aria-hidden="true">
                              ${svg`<line class="hover" x1=${xOf(chart.frame, hover)} x2=${xOf(chart.frame, hover)} y1="0" y2=${this.size.height}></line>`}
                          </svg>`
                        : nothing
                }
                ${chart ? html`<div class="look-plate look-legend">${chart.legend}</div>` : nothing}
            </div>
            <div class="axis">
                ${chart ? axis(chart.frame, today(this.hass), { day: (day) => this.day(day), today: this.text("card.today") }) : nothing}
            </div>
            ${chart && pointed ? this.tip(chart, hover) : nothing}
        </div>`;
    }

    private tip(chart: Chart, day: Day): TemplateResult {
        const x = xOf(chart.frame, day);
        const place = x < this.size.width / 2 ? `left: ${(x + 12).toFixed(0)}px` : `right: ${(this.size.width - x + 12).toFixed(0)}px`;
        return html`<div class="look-tip" style="${place}; top: 4px" aria-hidden="true">
            <b>${this.fullDay(day)}</b>
            ${chart.tip(day).map((line) => html`<div>${line}</div>`)}
        </div>`;
    }

    /** The day's values. */
    private measurementTip(data: MeasurementData, day: Day): TemplateResult[] {
        const lines: TemplateResult[] = [];
        const point = data.points.find(([measured]) => measured === day);
        const average = averageAt(data, day);
        if (point) {
            lines.push(html`<i class="key"></i>${this.text("tooltip.measured", { value: this.withUnit(data, point[1]) })}`);
        }
        if (average !== undefined) {
            lines.push(html`<i class="key average"></i>${this.text("tooltip.average", { value: this.withUnit(data, average) })}`);
        }
        if (point && average !== undefined) {
            const { value, decimals, unit } = this.amount(data, point[1] - average);
            lines.push(html`${this.text("tooltip.difference", { value: `${this.number(value, decimals, true)} ${unit}`.trim() })}`);
        }
        return lines;
    }

    /** The day's ice. `last` is the day last winter's measurement was made on, when that is what is drawn. */
    private iceTip(data: IceData, day: Day, last?: Day): TemplateResult[] {
        const lines: TemplateResult[] = [];
        const measurement = data.measurements.find((m) => m.day === (last ?? day));
        if (last) {
            lines.push(html`<i class="key ghost"></i>${this.text("tooltip.last_winter", { day: this.fullDay(last) })}`);
        }
        if (measurement && measurement.bearing !== null) {
            const kind = bearingClass(measurement.bearing, data.limits);
            const old = daysBetween(measurement.day, today(this.hass)) > data.max_age;
            const text = measurement.weak
                ? this.text(old ? "ice.weak_old" : "ice.weak")
                : this.text("tooltip.bearing", { value: this.number(measurement.bearing, 0) });
            lines.push(html`<i class="dot" style="background: ${CLASS_COLORS[kind]}"></i>${text}`);
            lines.push(html`${this.text(`ice.${old ? "class_old" : "class"}.${kind}`)}`);
        }
        const average = averageOn(data.average, day);
        if (average !== undefined && average >= 0.5) {
            lines.push(html`<i class="key average"></i>${this.text("tooltip.average", { value: `${this.number(average, 0)} cm` })}`);
        }
        if (data.events.freeze_up?.day === day) {
            lines.push(html`<i class="key freeze"></i>${this.text("ice.froze")}`);
        }
        if (data.events.break_up?.day === day) {
            lines.push(html`<i class="key thaw"></i>${this.text("ice.thawed")}`);
        }
        return lines;
    }

    private readonly pointAt = (event: PointerEvent): void => {
        if (this.chart) {
            const { frame, stops } = this.chart;
            const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
            const day = dayAt(frame, ((event.clientX - box.left) / box.width) * frame.width);
            this.hover = stops ? nearest(stops, day) : day;
        }
    };

    /**
     * The arrow keys move the day pointed at: on a chart of measurements made now and then, such as the winter's ice,
     * from one measurement to the next, and on a daily one by a day. Escape closes the tooltip.
     */
    private readonly moveAlong = (event: KeyboardEvent): void => {
        if (event.key === "Escape") {
            this.hover = undefined;
        } else if (this.chart && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
            event.preventDefault();
            this.hover = stepDay(this.hover, event.key === "ArrowLeft" ? -1 : 1, this.chart.frame, this.chart.stops);
        }
    };

    // ---- The line ----

    private line(reading: Reading): TemplateResult {
        const label = [reading.title, reading.main, reading.rest?.long, ...reading.sub].filter(Boolean).join(", ");
        return html`<div
            class="look-line look-line-inset look-fit-${this.lineFit.rest}"
            role="button"
            tabindex="0"
            aria-haspopup="dialog"
            aria-label=${label}
            title=${label}
            @click=${this.openWhole}
            @keydown=${(event: KeyboardEvent) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    this.openWhole();
                }
            }}
        >
            ${this.disc(reading)}
            <span class="look-line-main">${reading.main}</span>
            ${lineRest(reading.rest ? [reading.rest] : [], this.lineFit)}
        </div>`;
    }

    private readonly openWhole = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>(".look-dialog");
        if (!dialog || dialog.open || !this.config) {
            return;
        }
        const inner = document.createElement("syke-hydrology-card");
        inner.toggleAttribute("in-dialog", true);
        inner.setConfig(Object.fromEntries(Object.entries(this.config).filter(([key]) => !LINE_OPTIONS.includes(key))) as SykeCardConfig);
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

    // ---- Texts and numbers ----

    private ago(days: number): string {
        return days === 0 ? this.text("card.today") : this.days("ice.days_ago", days);
    }

    private days(key: string, days: number): string {
        return this.text(days === 1 ? `${key}_one` : key, { days: String(days) });
    }

    private until(days: number): string {
        return days > 0 ? this.days("ice.in_days", days) : this.ago(-days);
    }

    private number(value: number, decimals: number, signed = false): string {
        return formatNumber(this.hass, value, decimals, signed);
    }

    private day(day: Day): string {
        return formatDay(this.hass, day);
    }

    private fullDay(day: Day): string {
        return formatFullDay(this.hass, day);
    }

    private text(key: string, replacements?: Record<string, string>): string {
        return translate(languageOf(this.hass), key, replacements);
    }
}

/** The nearest of the days within five of the day, as a winter's ice is measured every ten days or so, or the day itself. */
export function nearest(days: Day[], day: Day): Day {
    const near = days.filter((each) => Math.abs(daysBetween(each, day)) <= 5);
    near.sort((a, b) => Math.abs(daysBetween(a, day)) - Math.abs(daysBetween(b, day)));
    return near[0] ?? day;
}

/**
 * The day an arrow key moves to from the day pointed at: the next or previous of `stops` when the chart has them,
 * otherwise a day on, within the chart. With nothing pointed at yet, the first press picks the chart's first or last.
 */
export function stepDay(pointed: Day | undefined, direction: 1 | -1, frame: ChartFrame, stops?: Day[]): Day | undefined {
    const last = addDays(frame.from, frame.days);
    if (stops) {
        const inFrame = stops.filter((day) => day >= frame.from && day <= last).sort();
        if (!inFrame.length) {
            return pointed;
        }
        if (pointed === undefined) {
            return direction > 0 ? inFrame[0] : inFrame.at(-1);
        }
        const next = direction > 0 ? inFrame.find((day) => day > pointed) : inFrame.filter((day) => day < pointed).at(-1);
        return next ?? pointed;
    }
    if (pointed === undefined) {
        return direction > 0 ? frame.from : last;
    }
    const next = addDays(pointed, direction);
    return next < frame.from || next > last ? pointed : next;
}

if (!customElements.get("syke-hydrology-card")) {
    console.info(
        `%c  SYKE-HYDROLOGY-CARD \n%c  ${CARD_VERSION}    `,
        "color: orange; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );

    const registry = window as unknown as { customCards?: CardRegistration[] };
    registry.customCards = registry.customCards ?? [];
    registry.customCards.push({
        type: "syke-hydrology-card",
        name: translate(browserLanguage(), "common.name"),
        description: translate(browserLanguage(), "common.description"),
        documentationURL: "https://github.com/jesmak/syke_hydrology#hydrology-card",
        preview: true,
    });
    customElements.define("syke-hydrology-card", SykeHydrologyCard);
}

declare global {
    interface HTMLElementTagNameMap {
        "syke-hydrology-card": SykeHydrologyCard;
    }
}
