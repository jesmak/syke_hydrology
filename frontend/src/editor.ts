/**
 * The card's visual editor, in the order the card is read: the layout, the header, the sensor, the chart and the parts
 * under it. Home Assistant provides ha-form and the selectors.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { SNOW_COURSE } from "./data";
import { Typing, dropdown, helperOf, layoutField, typedOnly } from "./editor-parts";
import { languageOf } from "./format";
import type { HomeAssistant } from "./hass";
import { translate } from "./localize/localize";
import { isIce, measurementOf } from "./sensors";
import { CHARTS, CHART_ROWS, DAYS_AHEAD, DAYS_BACK, ICON_MODES, LAYOUTS, iconModeOf } from "./types";
import type { SykeCardConfig } from "./types";

type FormData = Record<string, unknown>;

/** Shown in the form but left out of the configuration. */
const DEFAULTS: FormData = {
    layout: "full",
    icon_color: true,
    chart: "average",
    chart_rows: CHART_ROWS.preferred,
    show_tiles: true,
    show_layers: true,
    show_season: true,
};

export class SykeHydrologyCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: SykeCardConfig = { type: "custom:syke-hydrology-card", entity: "" };
    private readonly typing = new Typing(this, () => this.send());

    public setConfig(config: SykeCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        return html`<ha-form
            .hass=${this.hass}
            .data=${{ ...this.defaults(), ...this.config, icon_mode: iconModeOf(this.config) }}
            .schema=${this.schema(this.hass)}
            .computeLabel=${(entry: { name: string }) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry: { name: string }) =>
                entry.name === "days_back" && this.isSnow()
                    ? this.text("editor.snow_days_helper")
                    : helperOf((key) => this.text(key), entry.name)}
            @value-changed=${this.valueChanged}
        ></ha-form>`;
    }

    private schema(hass: HomeAssistant): FormData[] {
        const text = (key: string) => this.text(key);
        const ice = isIce(hass, this.config.entity);
        const snow = this.isSnow();
        const count = (name: string, { least, most }: { least: number; most: number }) => ({
            name,
            selector: { number: { min: least, max: most, step: 1, mode: "box" } },
        });
        const part = (name: string) => ({ name, selector: { boolean: {} } });
        const custom = iconModeOf(this.config) === "custom";
        return [
            layoutField(LAYOUTS, text),
            { name: "title", selector: { text: {} } },
            dropdown("icon_mode", ICON_MODES, text),
            ...(custom ? [{ name: "icon", selector: { icon: {} } }] : []),
            // Only the ice has a state that colours the icon.
            ...(ice && (!custom || this.config.icon) ? [part("icon_color")] : []),
            { name: "entity", required: true, selector: { entity: { filter: [{ integration: "syke_hydrology" }] } } },
            // The ice and a snow course are always drawn against the average.
            ...(ice || snow ? [] : [dropdown("chart", CHARTS, text)]),
            ...(ice ? [] : [count("days_back", DAYS_BACK)]),
            // The difference has nothing ahead of today.
            ...(ice || (!snow && this.config.chart === "difference") ? [] : [count("days_ahead", DAYS_AHEAD)]),
            count("chart_rows", { least: ice ? CHART_ROWS.leastIce : CHART_ROWS.least, most: CHART_ROWS.most }),
            ...(ice ? [part("show_layers"), part("show_season")] : [part("show_tiles")]),
        ];
    }

    private isSnow(): boolean {
        return measurementOf(this.hass, this.config.entity) === SNOW_COURSE;
    }

    /** A snow course's days follow the season until they are set, so it has no default for them. */
    private defaults(): FormData {
        return this.isSnow() ? DEFAULTS : { ...DEFAULTS, days_back: DAYS_BACK.preferred, days_ahead: DAYS_AHEAD.preferred };
    }

    private valueChanged(event: CustomEvent<{ value: FormData }>): void {
        event.stopPropagation();
        const { value } = event.detail;
        // The form's values with the configuration's keys in their order, so the YAML doesn't reshuffle at every change.
        const order = [...Object.keys(this.config).filter((key) => key in value), ...Object.keys(value)];
        const config = Object.fromEntries(order.map((key) => [key, value[key]])) as SykeCardConfig;
        const defaults = this.defaults();
        // A custom icon left empty is no icon, so the mode is kept whenever it is custom. Auto is the default, and has no icon.
        if (config.icon_mode === "auto") {
            delete config.icon_mode;
            delete config.icon;
        }
        for (const [key, set] of Object.entries(config)) {
            if (set === undefined || set === null || set === "" || set === defaults[key]) {
                delete config[key];
            }
        }
        const waits = typedOnly(config, this.config, ["title", "days_back", "days_ahead", "chart_rows"]);
        this.config = config;
        this.typing.changed(waits);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(languageOf(this.hass), key);
    }
}

if (!customElements.get("syke-hydrology-card-editor")) {
    customElements.define("syke-hydrology-card-editor", SykeHydrologyCardEditor);
}

declare global {
    interface HTMLElementTagNameMap {
        "syke-hydrology-card-editor": SykeHydrologyCardEditor;
    }
}
