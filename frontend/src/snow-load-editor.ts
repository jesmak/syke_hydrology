/**
 * The snow load card's visual editor, in the order the card is read: the layout, the header, the place, the snow course
 * and the earlier winters.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { Typing, helperOf, layoutField, typedOnly } from "./editor-parts";
import { languageOf } from "./format";
import type { HomeAssistant } from "./hass";
import { translate } from "./localize/localize";
import { DEFAULT_ICON, snowCourseSensors, snowLoadSensors } from "./snow-load";
import type { SnowLoadCardConfig } from "./snow-load";
import { LAYOUTS } from "./types";

type FormData = Record<string, unknown>;

/** Shown in the form but left out of the configuration. */
const DEFAULTS: FormData = { layout: "full", icon: DEFAULT_ICON, show_earlier_winters: true };

export class SykeSnowLoadCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: SnowLoadCardConfig = { type: "custom:syke-snow-load-card", entity: "" };
    private readonly typing = new Typing(this, () => this.send());

    public setConfig(config: SnowLoadCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        const { hass } = this;
        if (!hass) {
            return nothing;
        }
        const text = (key: string) => this.text(key);
        const sensor = (name: string, include_entities: string[]) => ({ name, selector: { entity: { include_entities } } });
        return html`<ha-form
            .hass=${hass}
            .data=${{ ...DEFAULTS, ...this.config }}
            .schema=${[
                layoutField(LAYOUTS, text),
                { name: "title", selector: { text: {} } },
                { name: "icon", selector: { icon: {} } },
                { ...sensor("entity", snowLoadSensors(hass)), required: true },
                { name: "name", selector: { text: {} } },
                sensor("snow_course_entity", snowCourseSensors(hass)),
                { name: "show_earlier_winters", selector: { boolean: {} } },
            ]}
            .computeLabel=${(entry: { name: string }) => text(`editor.${entry.name}`)}
            .computeHelper=${(entry: { name: string }) => helperOf(text, entry.name, text("title"))}
            @value-changed=${this.valueChanged}
        ></ha-form>`;
    }

    private valueChanged(event: CustomEvent<{ value: FormData }>): void {
        event.stopPropagation();
        const { value } = event.detail;
        // The form's values with the configuration's keys in their order, so the YAML doesn't reshuffle at every change.
        const order = [...Object.keys(this.config).filter((key) => key in value), ...Object.keys(value)];
        const config = Object.fromEntries(order.map((key) => [key, value[key]])) as SnowLoadCardConfig;
        // An emptied icon is none, as one left out is the default.
        config.icon ??= "";
        for (const [key, set] of Object.entries(config)) {
            if (set === undefined || set === null || (set === "" && key !== "icon") || set === DEFAULTS[key]) {
                delete config[key];
            }
        }
        const waits = typedOnly(config, this.config, ["title", "name"]);
        this.config = config;
        this.typing.changed(waits);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    /** The card's own text, or the one it shares with the hydrology card's editor. */
    private text(key: string): string {
        const own = translate(languageOf(this.hass), `snow_load.${key}`);
        return own === `snow_load.${key}` ? translate(languageOf(this.hass), key) : own;
    }
}

if (!customElements.get("syke-snow-load-card-editor")) {
    customElements.define("syke-snow-load-card-editor", SykeSnowLoadCardEditor);
}

declare global {
    interface HTMLElementTagNameMap {
        "syke-snow-load-card-editor": SykeSnowLoadCardEditor;
    }
}
