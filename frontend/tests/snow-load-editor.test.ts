import { describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "../src/hass";
import type { SnowLoadCardConfig } from "../src/snow-load";
import "../src/snow-load-editor";

const CONFIG: SnowLoadCardConfig = { type: "custom:syke-snow-load-card", entity: "sensor.b_load" };
const sensor = (entity_id: string, translation_key: string, platform = "syke_hydrology") => ({ entity_id, translation_key, platform });
const HASS = {
    language: "en",
    states: {},
    entities: {
        "sensor.b_load": sensor("sensor.b_load", "snow_load"),
        "sensor.a_load": sensor("sensor.a_load", "snow_load"),
        "sensor.course": sensor("sensor.course", "snow_water_equivalent"),
        "sensor.area": sensor("sensor.area", "areal_snow_water_equivalent"),
        "sensor.other": sensor("sensor.other", "snow_load", "other"),
    },
} as unknown as HomeAssistant;

type Form = HTMLElement & {
    data: Record<string, unknown>;
    schema: { name: string; selector: { entity?: { include_entities: string[] } } }[];
    computeLabel: (entry: { name: string }) => string;
    computeHelper: (entry: { name: string }) => string | undefined;
};

async function open(config = CONFIG) {
    const editor = document.createElement("syke-snow-load-card-editor");
    editor.setConfig(config);
    editor.hass = HASS;
    document.body.append(editor);
    await editor.updateComplete;
    const form = editor.shadowRoot!.querySelector<Form>("ha-form")!;
    const saved = vi.fn();
    editor.addEventListener("config-changed", (event) => saved((event as CustomEvent).detail.config));
    const change = (value: Record<string, unknown>) =>
        form.dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...form.data, ...value } } }));
    return { form, saved, change };
}

describe("the snow load card's editor", () => {
    it("offers the snow loads and the snow courses only", async () => {
        const { form } = await open();
        const offered = (name: string) => form.schema.find((entry) => entry.name === name)!.selector.entity!.include_entities;
        expect(offered("entity")).toEqual(["sensor.a_load", "sensor.b_load"]);
        expect(offered("snow_course_entity")).toEqual(["sensor.course"]);
    });

    it("has a label for every field, its own helpers and those it shares", async () => {
        const { form } = await open();
        for (const entry of form.schema) {
            expect(form.computeLabel(entry)).not.toContain("editor.");
        }
        expect(form.computeLabel({ name: "icon" })).toBe("Icon");
        expect(form.computeHelper({ name: "title" })).toContain("Snow load");
        expect(form.computeHelper({ name: "layout" })).toContain("tap");
        expect(form.computeHelper({ name: "no_such_field" })).toBeUndefined();
    });

    it("shows the defaults and leaves them out of the configuration", async () => {
        const { form, saved, change } = await open();
        expect(form.data).toMatchObject({ layout: "full", icon: "mdi:snowflake-alert", show_earlier_winters: true });
        change({ show_earlier_winters: false, layout: "line" });
        expect(saved).toHaveBeenLastCalledWith({ ...CONFIG, layout: "line", show_earlier_winters: false });
        change({ show_earlier_winters: true, layout: "full", icon: undefined, snow_course_entity: "sensor.course" });
        // An emptied icon is kept as none.
        expect(saved).toHaveBeenLastCalledWith({ ...CONFIG, icon: "", snow_course_entity: "sensor.course" });
    });
});
