import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "../src/hass";
import { cardEntities, partsOf, stationEntities } from "../src/sensors";
import type { SykeHydrologyCard } from "../src/syke-hydrology-card";
import type { IceData, MeasurementData } from "../src/types";

const LEVEL = "sensor.esimerkkijarvi_laituri_water_level";
const BEARS = "sensor.esimerkkijarvi_laituri_ice_bears";
const THICKNESS = "sensor.esimerkkijarvi_laituri_ice_bearing_thickness";
const MEASURED = "sensor.esimerkkijarvi_laituri_ice_measured";
const FREEZE = "sensor.esimerkkijarvi_laituri_freeze_up";

const MEASUREMENT: MeasurementData = {
    kind: "measurement",
    measurement: "water_level",
    station: "Esimerkkijärvi, Laituri",
    entity_id: LEVEL,
    average_entity_id: null,
    unit: "m",
    window: 30,
    average_back: 0,
    years: "1996–2025",
    points: [
        ["2026-11-09", 75.8],
        ["2026-11-10", 75.79],
    ],
    average: { "11-09": 75.97, "11-10": 75.96, "01-09": 76.05 },
};

const ICE: IceData = {
    kind: "ice",
    station: "Esimerkkijärvi, Laituri",
    measures_ice: true,
    limits: { walking: 10, snowmobile: 15, car: 20 },
    max_age: 14,
    window: 30,
    years: null,
    measurements: [{ day: "2026-02-09", total: 25, clear: 21, snow_ice: 4, snow_on_ice: 13, bearing: 23, weak: false }],
    average: { "02-09": 22.4 },
    events: { freeze_up: { day: "2026-01-01", average: 174, season_start: 7 } },
};

function hass(data: object | Error): HomeAssistant {
    const state = (entity_id: string, value: string) => ({ entity_id, state: value, last_changed: "", last_updated: "1", attributes: {} });
    return {
        language: "fi",
        locale: { language: "fi", number_format: "language" },
        config: { time_zone: "Europe/Helsinki" },
        states: {
            [LEVEL]: state(LEVEL, "75.79"),
            [BEARS]: state(BEARS, "unavailable"),
            [MEASURED]: state(MEASURED, "2026-02-09"),
            [FREEZE]: state(FREEZE, "2026-01-01"),
        },
        entities: {
            [BEARS]: { entity_id: BEARS, platform: "syke_hydrology", translation_key: "ice_bearing_class", device_id: "laituri" },
            [THICKNESS]: { entity_id: THICKNESS, platform: "syke_hydrology", translation_key: "ice_bearing", device_id: "laituri" },
            [FREEZE]: { entity_id: FREEZE, platform: "syke_hydrology", translation_key: "freeze_up", device_id: "laituri" },
            [MEASURED]: { entity_id: MEASURED, platform: "syke_hydrology", translation_key: "ice_measured", device_id: "laituri" },
            "sensor.esimerkkijarvi_laituri_water_level_long_term_average": {
                entity_id: "sensor.esimerkkijarvi_laituri_water_level_long_term_average",
                platform: "syke_hydrology",
                translation_key: "water_level_average",
            },
            [LEVEL]: {
                entity_id: LEVEL,
                platform: "syke_hydrology",
                translation_key: "water_level",
                display_precision: 2,
                device_id: "laituri",
            },
        },
        formatEntityName: () => "Vedenkorkeus",
        callWS: vi.fn(async () => {
            if (data instanceof Error) {
                throw data;
            }
            return data;
        }) as HomeAssistant["callWS"],
    };
}

async function card(entity: string, data: object | Error, config: Record<string, unknown> = {}): Promise<SykeHydrologyCard> {
    const element = document.createElement("syke-hydrology-card");
    element.setConfig({ type: "custom:syke-hydrology-card", entity, ...config });
    element.hass = hass(data);
    document.body.append(element);
    await element.updateComplete;
    // The fetch resolves, the card draws what came, measures its plot and draws the chart in it.
    await new Promise((resolve) => setTimeout(resolve, 0));
    await element.updateComplete;
    return element;
}

function textOf(element: Element, selector?: string): string {
    const part = selector ? element.shadowRoot?.querySelector(selector) : element.shadowRoot;
    return part?.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

/** What the tooltip says of the day. */
async function tipOf(element: SykeHydrologyCard, day: string): Promise<string[]> {
    (element as unknown as { hover: string }).hover = day;
    await element.updateComplete;
    return [...(element.shadowRoot?.querySelectorAll(".look-tip > div") ?? [])].map((line) => line.textContent?.trim() ?? "");
}

beforeAll(async () => {
    // happy-dom lays nothing out, so every element would be 0 px wide and have no chart.
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(360);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(180);
    vi.spyOn(console, "info").mockImplementation(() => undefined);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-11T10:00:00Z"));
    await import("../src/syke-hydrology-card");
});

afterEach(() => {
    document.body.innerHTML = "";
});

describe("the configuration", () => {
    const set = (config: Record<string, unknown>) => () =>
        document.createElement("syke-hydrology-card").setConfig({ type: "custom:syke-hydrology-card", entity: LEVEL, ...config });

    it("needs known values", () => {
        expect(set({ entity: 5 })).toThrow();
        expect(set({ icon_color: "no" })).toThrow(/icon_color/);
        expect(set({ chart: "pie" })).toThrow();
        expect(set({ layout: "tiny" })).toThrow();
        expect(set({ chart_rows: 0 })).toThrow();
        expect(set({ icon_mode: "none" })).toThrow(/icon_mode/);
        expect(set({ days_back: 6 })).toThrow(/days_back/);
        expect(set({ days_back: 366 })).toThrow(/days_back/);
        expect(set({ days_ahead: -1 })).toThrow(/days_ahead/);
        expect(set({ days_ahead: 1.5 })).toThrow(/days_ahead/);
        expect(set({ height: -5 })).toThrow();
        expect(set({ chart: "difference", layout: "line", chart_rows: 1, days_back: 365, days_ahead: 0, height: 300 })).not.toThrow();
    });

    it("names the options that are gone", () => {
        expect(set({ height_mode: "max", max_height: 300 })).toThrow(/height_mode, max_height/);
        expect(set({ row_step: "half" })).toThrow(/row_step/);
    });

    it("offers the water level first in the picker, never an average", () => {
        expect(cardEntities(hass(MEASUREMENT))).toEqual([LEVEL, BEARS, FREEZE, MEASURED]);
    });
});

describe("the height", () => {
    const rows = (entity: string, config: Record<string, unknown> = {}) => {
        const element = document.createElement("syke-hydrology-card");
        element.hass = hass(MEASUREMENT);
        element.setConfig({ type: "custom:syke-hydrology-card", entity, ...config });
        return element.getGridOptions().rows;
    };

    it("is the same for a measurement and the ice with everything shown", () => {
        expect(rows(LEVEL)).toBe(6);
        expect(rows(BEARS)).toBe(6);
    });

    it("follows from what is shown", () => {
        expect(rows(LEVEL, { layout: "line" })).toBe(1);
        expect(rows(LEVEL, { chart_rows: 4 })).toBe(7);
        expect(rows(LEVEL, { chart_rows: 2, show_tiles: false })).toBe(4);
        expect(rows(LEVEL, { chart_rows: 1 })).toBe(4);
        expect(rows(BEARS, { show_layers: false, show_season: false })).toBe(5);
    });

    it("gives the ice's chart two rows at the least, as its limits don't fit on one", () => {
        expect(rows(BEARS, { chart_rows: 1 })).toBe(5);
        expect(rows(BEARS, { chart_rows: 2 })).toBe(5);
    });

    it("rounds a height in pixels up to whole rows in a sections view, and never goes under the parts", () => {
        expect(rows(LEVEL, { height: 400 })).toBe(7);
        expect(rows(LEVEL, { height: 100 })).toBe(6);
    });
});

describe("a measurement", () => {
    it("asks the integration for its data and tells its value against the average", async () => {
        const element = await card(LEVEL, MEASUREMENT);
        expect(element.hass?.callWS).toHaveBeenCalledWith({ type: "syke_hydrology/card", entity_id: LEVEL });
        expect(textOf(element, ".look-title")).toBe("Vedenkorkeus");
        expect(textOf(element, ".reading")).toBe("75,79 m");
        expect(textOf(element, ".look-sub")).toBe("Esimerkkijärvi, Laituri · 10.11. 17 cm alle ka.");
    });

    it("has tiles of the average, the week and the year before, with a dash for one that wasn't measured", async () => {
        const element = await card(LEVEL, {
            ...MEASUREMENT,
            points: [
                ["2025-11-10", 75.6],
                ["2026-11-03", 75.7],
                ["2026-11-10", 75.79],
            ],
        });
        expect(textOf(element, ".tiles")).toBe("Keskiarvo 75,96 m Muutos 7 vrk +9 cm Vuosi sitten 75,60 m");
        const sparse = await card(LEVEL, MEASUREMENT);
        expect(textOf(sparse, ".tiles")).toBe("Keskiarvo 75,96 m Muutos 7 vrk – cm Vuosi sitten – m");
    });

    it("measured now and then has the measurement before and the average winter's peak instead", async () => {
        const snow: MeasurementData = {
            ...MEASUREMENT,
            measurement: "snow_water_equivalent",
            unit: "mm",
            points: [["2026-03-16", 29.55]],
            average: { "03-12": 115.2, "11-10": 3, "11-12": 5 },
        };
        const element = await card(LEVEL, snow);
        expect(textOf(element, ".reading")).toContain("–");
        expect(textOf(element, ".look-sub")).toBe("Esimerkkijärvi, Laituri · mitattu 16.3.2026");
        // The average has no value on the 11th, so it is read from the line between its days.
        expect(textOf(element, ".tiles")).toMatch(/^Keskiarvo 4,00 mm Ed\. mittaus 29,55 mm Huippu 12\.3\. 115,20 mm$/);
    });

    it("has a tooltip of the day's measurement, average and difference", async () => {
        expect(await tipOf(await card(LEVEL, MEASUREMENT), "2026-11-10")).toEqual([
            "Mitattu 75,79 m",
            "Keskiarvo 75,96 m",
            "Ero keskiarvoon −17 cm",
        ]);
    });

    it("has the sensor's icon, or one of its own, or none, in either layout", async () => {
        const disc = async (config: Record<string, unknown>) =>
            (await card(LEVEL, MEASUREMENT, config)).shadowRoot?.querySelector(".look-disc");
        for (const layout of ["full", "line"]) {
            expect((await disc({ layout }))?.querySelector("ha-state-icon")).not.toBeNull();
            expect((await disc({ layout, icon: "mdi:waves" }))?.querySelector<HTMLElement & { icon?: string }>("ha-icon")?.icon).toBe(
                "mdi:waves",
            );
            expect(await disc({ layout, icon_mode: "custom" })).toBeNull();
            expect((await disc({ layout, icon_mode: "auto", icon: "mdi:waves" }))?.querySelector("ha-state-icon")).not.toBeNull();
        }
    });

    it("is drawn over the days asked for", async () => {
        const days = async (config: Record<string, unknown>, data: MeasurementData = MEASUREMENT) => {
            const element = await card(LEVEL, data, config);
            const { frame } = (element as unknown as { chart: { frame: { from: string; days: number } } }).chart;
            return [frame.from, frame.days];
        };
        expect(await days({})).toEqual(["2026-08-13", 150]);
        expect(await days({ days_back: 10, days_ahead: 0 })).toEqual(["2026-11-01", 10]);
        expect(await days({ days_back: 10, chart: "difference" })).toEqual(["2026-10-31", 12]);
        const snow = { ...MEASUREMENT, measurement: "snow_water_equivalent" };
        const seasonal = await days({}, snow);
        expect(await days({ days_ahead: 0 }, snow)).toEqual(["2026-08-13", 90]);
        expect(seasonal).not.toEqual(await days({ days_back: 90, days_ahead: 60 }, snow));
    });

    it("has days on the axis of a short chart and months on a long one's", async () => {
        const labels = async (config: Record<string, unknown>) => {
            const element = await card(LEVEL, MEASUREMENT, config);
            return [...(element.shadowRoot?.querySelectorAll(".axis span") ?? [])].map((label) => label.textContent);
        };
        expect(await labels({ days_back: 14, days_ahead: 7 })).toEqual([
            "30.10.",
            "1.11.",
            "3.11.",
            "5.11.",
            "7.11.",
            "9.11.",
            "13.11.",
            "15.11.",
            "17.11.",
            "tänään",
        ]);
        expect(await labels({ days_back: 365, days_ahead: 365 })).toEqual([
            "1.1.",
            "1.4.",
            "1.7.",
            "1.10.",
            "1.1.",
            "1.4.",
            "1.7.",
            "1.10.",
        ]);
    });

    it("on one row is the value and its difference", async () => {
        const element = await card(LEVEL, MEASUREMENT, { layout: "line" });
        expect(textOf(element, ".look-line-main")).toBe("75,79 m");
        expect(textOf(element, ".look-rest-long")).toBe("17 cm alle ka.");
    });
});

describe("the ice", () => {
    const measured = (day: string, weak = false): IceData => ({
        ...ICE,
        measurements: [{ ...ICE.measurements[0], day, weak, ...(weak ? { total: null, clear: null, snow_ice: null, bearing: 0 } : {}) }],
    });

    it("in autumn tells there is no ice, when it was last measured and when it freezes on average", async () => {
        const element = await card(BEARS, ICE);
        expect(textOf(element, ".look-header")).toBe("Jää Ei jäätä");
        expect(textOf(element, ".look-sub")).toBe("Esimerkkijärvi, Laituri · mitattu 9.2.2026");
        expect(textOf(element, ".season")).toContain("Jäätyy ka.22.12. · 41 vrk päästä, viimeksi 1.1.");
        expect(textOf(element, ".layers")).toBe("Lunta –Kohvaa –Teräsjäätä –");
    });

    it("tells what it bears and its layers", async () => {
        const element = await card(BEARS, measured("2026-11-09"));
        expect(textOf(element, ".look-title")).toBe("Kantaa auton");
        expect(textOf(element, ".look-sub")).toBe("Esimerkkijärvi, Laituri · 9.11., 2 vrk sitten");
        expect(textOf(element, ".layers")).toBe("Lunta 13 cmKohvaa 4 cmTeräsjäätä 21 cm");
    });

    it("tells an old measurement in the past tense, and that the ice may have weakened", async () => {
        const element = await card(BEARS, measured("2026-10-25"));
        expect(textOf(element, ".look-title")).toBe("Kantoi auton");
        expect(textOf(element, ".look-sub.old")).toBe("Mitattu 17 vrk sitten, voi olla heikentynyt");
    });

    it("still tells what it bears under a title of the user's own, and the warning before what it bore", async () => {
        const fresh = await card(BEARS, measured("2026-11-09"), { title: "Mökkiranta" });
        expect(textOf(fresh, ".look-title")).toBe("Mökkiranta");
        expect(textOf(fresh, ".look-sub")).toBe("Kantaa auton · 9.11., 2 vrk sitten");
        const old = await card(BEARS, measured("2026-10-25", true), { title: " " });
        expect(textOf(old, ".look-title")).toBe("");
        expect(textOf(old, ".look-sub")).toBe("Mitattu 17 vrk sitten, voi olla heikentynyt · Oli heikkoa jäätä");
    });

    it("has a tooltip of a measurement's bearing and what it bears", async () => {
        expect(await tipOf(await card(BEARS, measured("2026-11-09")), "2026-11-09")).toEqual(["Kantava paksuus 23 cm", "Kantaa auton"]);
    });

    it("names last winter's line, drawn a year on, in the legend and in its tooltip", async () => {
        const element = await card(BEARS, ICE);
        expect(textOf(element, ".look-legend")).toContain("Viime talvi");
        expect(textOf(element, ".look-legend")).not.toContain("Kantavuus");
        expect(await tipOf(element, "2027-02-09")).toEqual([
            "Viime talvi 9.2.2026",
            "Kantava paksuus 23 cm",
            "Kantoi auton",
            "Keskiarvo 22 cm",
        ]);
    });

    it("too weak to measure is told as weak, and as 0 cm", async () => {
        const element = await card(BEARS, measured("2026-11-09", true));
        expect(textOf(element, ".look-header")).toBe("Heikkoa jäätä 0 cm");
        expect(await tipOf(element, "2026-11-09")).toEqual(["Heikkoa jäätä", "Ei kanna"]);
    });

    it("on one row has its thickness and age, and of an old measurement the age where there is room for one", async () => {
        const fresh = await card(BEARS, measured("2026-11-09"), { layout: "line" });
        expect(textOf(fresh, ".look-line-main")).toBe("Kantaa auton");
        expect(textOf(fresh, ".look-rest-long")).toBe("23 cm · 2 vrk sitten");
        expect(textOf(fresh, ".look-rest-short")).toBe("23 cm");
        const old = await card(BEARS, measured("2026-10-25"), { layout: "line" });
        expect(textOf(old, ".look-line-main")).toBe("Kantoi auton");
        expect(textOf(old, ".look-rest-long .old")).toBe("23 cm · 17 vrk sitten");
        expect(textOf(old, ".look-rest-short .old")).toBe("17 vrk sitten");
    });

    it("opens whole from the line, and its dialog is closed and emptied when the card leaves the page", async () => {
        const element = await card(BEARS, measured("2026-11-09"), { layout: "line", chart_rows: 4 });
        element.shadowRoot?.querySelector<HTMLElement>(".look-line")?.click();
        const dialog = element.shadowRoot?.querySelector("dialog");
        expect(dialog?.open).toBe(true);
        expect(dialog?.querySelector("syke-hydrology-card")?.getGridOptions().rows).toBe(7);
        element.remove();
        expect(dialog?.open).toBe(false);
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(dialog?.childElementCount).toBe(0);
    });

    it("finds its station's other sensors, and looks them up only once for each registry", () => {
        const registry = hass(ICE);
        const entities = { ...registry.entities, "sensor.other": { entity_id: "sensor.other", platform: "other", device_id: "toinen" } };
        const before = { ...registry, entities };
        const found = stationEntities(before, FREEZE);
        expect(found[0]).toBe(FREEZE);
        expect([...found].sort()).toEqual([LEVEL, BEARS, THICKNESS, MEASURED, FREEZE].sort());
        expect(stationEntities({ ...before }, FREEZE)).toBe(found);
        expect(stationEntities(before, BEARS)[0]).toBe(BEARS);
        expect(stationEntities({ ...before, entities: { ...entities } }, FREEZE)).not.toBe(found);
    });

    it("has only its dates at a station that doesn't measure it", () => {
        const registry = hass(ICE);
        expect(partsOf(registry, { entity: FREEZE })).toEqual({ ice: true, tiles: false, layers: true, season: true });
        // The station's sensors are remembered for as long as the registry is the same object.
        const entities = { ...registry.entities };
        delete entities[BEARS];
        expect(partsOf({ ...registry, entities }, { entity: FREEZE })).toEqual({ ice: true, tiles: false, layers: false, season: true });
    });

    it("opens the bearing thickness from the reading, and a date's own from the date, by a key too", async () => {
        const element = await card(MEASURED, measured("2026-11-09"));
        const opened: string[] = [];
        element.addEventListener("hass-more-info", (event) => opened.push((event as CustomEvent<{ entityId: string }>).detail.entityId));
        element.shadowRoot?.querySelector<HTMLElement>(".reading")?.click();
        const date = element.shadowRoot?.querySelector<HTMLElement>(".date");
        date?.click();
        date?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
        expect(opened).toEqual([THICKNESS, FREEZE, FREEZE]);
    });

    it("colours its icon by what it bears, one of the user's own too, unless the colour is off", async () => {
        const color = async (config: Record<string, unknown>) =>
            (await card(BEARS, measured("2026-11-09"), config)).shadowRoot
                ?.querySelector<HTMLElement>(".look-disc")
                ?.style.getPropertyValue("--look-state") ?? "no icon";
        for (const layout of ["full", "line"]) {
            expect(await color({ layout })).toContain("car");
            expect(await color({ layout, icon: "mdi:waves" })).toContain("car");
            expect(await color({ layout, icon_color: false })).toBe("");
        }
    });
});

describe("a problem", () => {
    const failure = (code?: string) => Object.assign(new Error("no"), { code });
    const words = (element: Element) => textOf(element, ".look-message-words");
    const ids = (element: Element) => textOf(element, ".look-ids");

    it("is told for each reason, with the sensor's ID only in its popup", async () => {
        expect(words(await card("", MEASUREMENT))).toBe("Valitse SYKE-hydrologian anturi kortin asetuksista");
        const missing = await card("sensor.not_there", MEASUREMENT);
        expect([words(missing), ids(missing)]).toEqual(["Anturia ei löydy", "sensor.not_there"]);
        const wrong = await card(LEVEL, failure("not_found"));
        expect([words(wrong), ids(wrong)]).toEqual(["Valittu anturi ei ole SYKE-hydrologian anturi", LEVEL]);
        expect(words(await card(LEVEL, failure("not_loaded")))).toBe("Aseman tiedot eivät ole juuri nyt saatavilla");
    });

    it("has over it only the icon and the title of the configuration", async () => {
        const bare = await card("sensor.not_there", MEASUREMENT);
        expect(bare.shadowRoot?.querySelector(".look-header")).toBeNull();
        const own = await card("sensor.not_there", MEASUREMENT, { title: "Mökkiranta", icon: "mdi:waves" });
        expect(textOf(own, ".look-header")).toBe("Mökkiranta");
        expect(own.shadowRoot?.querySelector<HTMLElement & { icon?: string }>(".look-disc ha-icon")?.icon).toBe("mdi:waves");
        const automatic = await card("sensor.not_there", MEASUREMENT, { icon_mode: "auto", icon: "mdi:waves", title: " " });
        expect(automatic.shadowRoot?.querySelector(".look-header")).toBeNull();
    });

    it("leaves the line's dialog open, with its close button", async () => {
        const element = await card(LEVEL, MEASUREMENT, { layout: "line" });
        element.shadowRoot?.querySelector<HTMLElement>(".look-line")?.click();
        const dialog = element.shadowRoot?.querySelector("dialog");
        const before = element.hass as HomeAssistant;
        element.hass = { ...before, states: { ...before.states, [LEVEL]: undefined } };
        await element.updateComplete;
        const inner = dialog?.querySelector("syke-hydrology-card") as SykeHydrologyCard;
        await inner.updateComplete;
        expect(element.shadowRoot?.querySelector(".look-beside")).not.toBeNull();
        expect(words(inner)).toBe("Anturia ei löydy");
        expect(dialog?.open && dialog.isConnected).toBe(true);
        inner.shadowRoot?.querySelector<HTMLElement>(".close")?.click();
        expect(dialog?.open).toBe(false);
    });
});

describe("fetching", () => {
    it("asks again when another sensor of the station changes, as a new measurement can leave the card's own as it was", async () => {
        const element = await card(BEARS, ICE);
        const before = element.hass as HomeAssistant;
        const measured = before.states[MEASURED] as NonNullable<HomeAssistant["states"][string]>;
        element.hass = { ...before, states: { ...before.states, [MEASURED]: { ...measured, state: "2026-02-19", last_updated: "2" } } };
        await element.updateComplete;
        expect(before.callWS).toHaveBeenCalledTimes(2);
    });
});

describe("the editor's icon", () => {
    /** The configuration the editor sends when its form changes to the given values. */
    async function sent(config: Record<string, unknown>, value: Record<string, unknown>): Promise<Record<string, unknown>> {
        const editor = document.createElement("syke-hydrology-card-editor") as HTMLElement & {
            hass: HomeAssistant;
            setConfig(config: Record<string, unknown>): void;
            updateComplete: Promise<boolean>;
        };
        editor.hass = hass(MEASUREMENT);
        editor.setConfig({ type: "custom:syke-hydrology-card", entity: LEVEL, ...config });
        document.body.append(editor);
        await editor.updateComplete;
        let detail: Record<string, unknown> = {};
        editor.addEventListener("config-changed", (event) => (detail = (event as CustomEvent).detail.config));
        const form = editor.shadowRoot?.querySelector("ha-form") as HTMLElement & {
            data: Record<string, unknown>;
            schema: { name: string }[];
        };
        const names = () => form.schema.map((field) => field.name);
        const shown = { mode: form.data.icon_mode, picker: names().includes("icon"), color: names().includes("icon_color") };
        form.dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...form.data, ...value } } }));
        editor.remove();
        return { ...detail, shown };
    }

    it("is automatic until a custom one is chosen, which may be left empty for none", async () => {
        expect(await sent({}, {})).toEqual({
            type: "custom:syke-hydrology-card",
            entity: LEVEL,
            shown: { mode: "auto", picker: false, color: false },
        });
        expect(await sent({}, { icon_mode: "custom" })).toMatchObject({ icon_mode: "custom" });
        expect(await sent({ icon: "mdi:waves" }, {})).toMatchObject({ icon: "mdi:waves", shown: { mode: "custom", picker: true } });
        const back = await sent({ icon_mode: "custom", icon: "mdi:waves" }, { icon_mode: "auto" });
        expect(back).not.toHaveProperty("icon");
        expect(back).not.toHaveProperty("icon_mode");
    });

    it("has its colour's switch for the ice alone, while there is an icon", async () => {
        const ice = { entity: BEARS };
        expect(await sent(ice, {})).toMatchObject({ shown: { color: true } });
        expect(await sent({ ...ice, icon_color: false }, { icon_color: true })).not.toHaveProperty("icon_color");
        expect(await sent(ice, { icon_color: false })).toMatchObject({ icon_color: false });
        expect(await sent({ ...ice, icon_mode: "custom" }, {})).toMatchObject({ shown: { color: false } });
        expect(await sent({ ...ice, icon: "mdi:waves" }, {})).toMatchObject({ shown: { color: true } });
    });
});

describe("a fetch that fails after data was drawn", () => {
    /** Fails the fetch that a change of a sensor starts, and then the one after a minute. */
    async function failTwice(entity: string, data: object): Promise<[string, string]> {
        const element = await card(entity, data);
        const before = element.hass as HomeAssistant;
        const measured = before.states[MEASURED] as NonNullable<HomeAssistant["states"][string]>;
        vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"], now: new Date("2026-11-11T10:00:00Z") });
        try {
            element.hass = {
                ...before,
                states: { ...before.states, [MEASURED]: { ...measured, last_updated: "2" } },
                callWS: vi.fn(() => Promise.reject(new Error("not loaded"))) as HomeAssistant["callWS"],
            };
            await vi.advanceTimersByTimeAsync(1000);
            const once = textOf(element);
            await vi.advanceTimersByTimeAsync(60_000);
            return [once, textOf(element)];
        } finally {
            vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-11T10:00:00Z") });
        }
    }

    it("keeps the ice over one failure, not two, as it may have weakened", async () => {
        const [once, twice] = await failTwice(BEARS, { ...ICE, measurements: [{ ...ICE.measurements[0], day: "2026-11-09" }] });
        expect(once).toContain("Kantaa auton");
        expect(twice).not.toContain("Kantaa auton");
        expect(twice).toContain("Aseman tiedot eivät ole juuri nyt saatavilla");
    });

    it("keeps a measurement", async () => {
        const [, twice] = await failTwice(LEVEL, MEASUREMENT);
        expect(twice).toContain("75,79");
    });
});

describe("pointing at a chart", () => {
    const frame = { from: "2026-11-01", days: 195, width: 400 };
    const stops = ["2027-01-09", "2027-01-23", "2027-02-06"];

    it("snaps to the nearest measurement within five days, or stays on the day", async () => {
        const { nearest } = await import("../src/syke-hydrology-card");
        expect(nearest(stops, "2027-01-12")).toBe("2027-01-09");
        expect(nearest(stops, "2027-01-20")).toBe("2027-01-23");
        expect(nearest(stops, "2027-01-16")).toBe("2027-01-16");
    });

    it("steps from one measurement to the next on the ice, however far apart, and stops at the ends", async () => {
        const { stepDay } = await import("../src/syke-hydrology-card");
        expect(stepDay(undefined, 1, frame, stops)).toBe("2027-01-09");
        expect(stepDay(undefined, -1, frame, stops)).toBe("2027-02-06");
        expect(stepDay("2027-01-09", 1, frame, stops)).toBe("2027-01-23");
        expect(stepDay("2027-01-16", -1, frame, stops)).toBe("2027-01-09");
        expect(stepDay("2027-02-06", 1, frame, stops)).toBe("2027-02-06");
    });

    it("steps a day at a time on a daily chart, within it", async () => {
        const { stepDay } = await import("../src/syke-hydrology-card");
        expect(stepDay(undefined, 1, frame)).toBe("2026-11-01");
        expect(stepDay("2026-12-31", 1, frame)).toBe("2027-01-01");
        expect(stepDay("2026-11-01", -1, frame)).toBe("2026-11-01");
    });
});
