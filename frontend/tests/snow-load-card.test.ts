import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "../src/hass";
import { cardEntities } from "../src/sensors";
import type { DayLoad, SnowLoadData } from "../src/snow-load";
import "../src/syke-snow-load-card";
import type { SykeSnowLoadCard } from "../src/syke-snow-load-card";

const PLACE = "sensor.mokki_snow_load";
const COURSE = "sensor.esimerkkivaara_snow_water_equivalent";
const CONFIG = { type: "custom:syke-snow-load-card", entity: PLACE, snow_course_entity: COURSE };

/** The model's days of one winter, kept by the integration, and the forecast. */
const DAYS: DayLoad[] = [
    ["2027-02-08", 40],
    ["2027-02-09", 48.4],
    ["2027-02-10", 50],
    ["2027-02-11", 62],
    ["2027-02-12", 55],
];
const READINGS: DayLoad[] = [
    ["2025-02-01", 90],
    ["2025-03-01", 120],
    ["2026-02-01", 30],
    ["2026-03-01", 70],
    ["2027-02-01", 38],
];

interface House {
    load?: string;
    days?: DayLoad[];
    readings?: DayLoad[] | null;
    error?: { code: string };
    language?: string;
}

function house({ load = "50", days = DAYS, readings = READINGS, error, language = "fi" }: House = {}) {
    const state = (entity_id: string, value: string) => ({ entity_id, state: value, last_changed: "", last_updated: "1", attributes: {} });
    const names: Record<string, string> = { [PLACE]: "Mökki", [COURSE]: "Esimerkkivaara" };
    const sent: Record<string, unknown>[] = [];
    const home = {
        sent,
        error,
        language,
        locale: { language, number_format: "language" },
        config: { time_zone: "Europe/Helsinki" },
        states: { [PLACE]: state(PLACE, load), [COURSE]: state(COURSE, "38") } as HomeAssistant["states"],
        entities: {
            [PLACE]: { entity_id: PLACE, platform: "syke_hydrology", translation_key: "snow_load" },
            [COURSE]: { entity_id: COURSE, platform: "syke_hydrology", translation_key: "snow_water_equivalent" },
        },
        formatEntityName: (of: { entity_id: string }) => names[of.entity_id] ?? "",
        callWS: async (message: Record<string, unknown>): Promise<SnowLoadData> => {
            sent.push(message);
            if (home.error) {
                throw home.error;
            }
            const day = new Date().toISOString().slice(0, 10);
            const measured = message.snow_course_entity ? (readings?.filter(([each]) => each <= day) ?? null) : null;
            return { days, readings: measured, highest: measured && ["1981-03-15", 190] };
        },
    };
    return home;
}

const asHass = (home: ReturnType<typeof house>) => home as unknown as HomeAssistant;

async function settle(card: SykeSnowLoadCard): Promise<void> {
    for (let round = 0; round < 5; round++) {
        await vi.advanceTimersByTimeAsync(0);
        await card.updateComplete;
    }
}

async function show(home: ReturnType<typeof house>, day = "2027-02-10", config: Record<string, unknown> = {}): Promise<SykeSnowLoadCard> {
    vi.setSystemTime(new Date(`${day}T12:00:00+02:00`));
    const card = document.createElement("syke-snow-load-card");
    card.setConfig({ ...CONFIG, ...config });
    card.hass = asHass({ ...home });
    document.body.append(card);
    await settle(card);
    return card;
}

const all = (card: SykeSnowLoadCard, selector: string) => [...card.shadowRoot!.querySelectorAll<HTMLElement>(selector)];
const texts = (card: SykeSnowLoadCard, selector: string) => all(card, selector).map((it) => it.textContent!.replace(/\s+/g, " ").trim());
const popups = (card: SykeSnowLoadCard) => all(card, ".look-tip").map((tip) => [...tip.children].map((line) => line.textContent));

async function press(card: SykeSnowLoadCard, ...keys: string[]): Promise<void> {
    for (const key of keys) {
        all(card, ".winters")[0]!.dispatchEvent(new KeyboardEvent("keydown", { key }));
    }
    await settle(card);
}

/** The popups that are open, as the tests' DOM has no popovers. */
const open = new Set<HTMLElement>();

beforeEach(() => {
    open.clear();
    HTMLElement.prototype.togglePopover = function (this: HTMLElement, force) {
        open[force ? "add" : "delete"](this);
        return !!force;
    };
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
        this.open = true;
    };
    vi.useFakeTimers();
    vi.spyOn(console, "info").mockImplementation(() => undefined);
    // happy-dom lays nothing out, so the big chart is given its size.
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(392);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(164);
});

afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
    vi.useRealTimers();
});

describe("the snow load card", () => {
    it("draws this winter with its forecast, and each earlier winter on a lane with its peak", async () => {
        const card = await show(house());
        expect(texts(card, ".reading")).toEqual(["50 kg/m²"]);
        expect(texts(card, ".look-sub")).toEqual(["Mökki · ennuste enintään 62 kg/m² 11.2."]);
        expect(texts(card, ".look-legend > span")).toEqual(["Talvi 26–27", "Ennuste"]);
        expect(all(card, ".now path.load, .now path.ahead")).toHaveLength(2);
        expect(all(card, ".now .measured")).toHaveLength(1);
        expect(texts(card, ".name")).toEqual(["25–26", "24–25", "23–24", "22–23", "21–22"]);
        expect(texts(card, ".peak")).toEqual(["70 kg/m²", "120 kg/m²", "–", "–", "–"]);
        expect(texts(card, ".footer .pill")).toEqual(["Esimerkkivaara 38 kg/m² 1.2."]);
        // The most ever measured is far above the chart, and the scale isn't stretched for it.
        expect(all(card, ".record")).toHaveLength(0);
    });

    it.each([
        // Under 3 kg/m² more isn't told as growth.
        [[50, 52, 51], "ennuste 51 kg/m² 12.2."],
        [[50, 53, 51], "ennuste enintään 53 kg/m² 11.2."],
        [[50, 20, 0], "ennuste 0 kg/m² 12.2."],
        [[0, 0.4, 0], "ei lunta tiedossa 12.2. asti"],
        [[0, 1.6, 2], "ennuste 2 kg/m² 12.2."],
    ])("tells of the forecast %j as %s", async ([now, ...ahead], told) => {
        const days = [now!, ...ahead].map((load, index): DayLoad => [`2027-02-1${index}`, load]);
        const card = await show(house({ load: String(now), days }));
        expect(texts(card, ".look-sub")).toEqual([`Mökki · ${told}`]);
    });

    it("draws the model's days of an earlier winter once it has them, and its measurements as dots", async () => {
        const days: DayLoad[] = [["2026-01-10", 20], ["2026-02-20", 80.6], ...DAYS];
        const card = await show(house({ days }));
        const [lane] = all(card, ".lane");
        expect(texts(card, ".peak")[0]).toBe("81 kg/m²");
        expect(lane!.querySelectorAll(".measured")).toHaveLength(2);
        expect(lane!.querySelector(".earlier")!.getAttribute("d")!.match(/[ML]/g)).toHaveLength(2);
    });

    it("draws the last winter dotted until this one has snow", async () => {
        const bare: DayLoad[] = [
            ["2026-11-19", 0],
            ["2026-11-20", 0.3],
        ];
        const card = await show(house({ load: "0.3", days: bare }), "2026-11-20");
        expect(texts(card, ".look-legend")).toEqual(["Viime talvi"]);
        expect(all(card, ".now path.ghost")).toHaveLength(1);
        expect(all(card, ".now .measured, .now path.load")).toHaveLength(0);
        expect(texts(card, ".footer .pill")).toEqual(["Esimerkkivaara, ei vielä mittauksia"]);
        // The last winter is on two charts, and only the one pointed at has the popup.
        await press(card, "ArrowRight");
        expect(popups(card)).toEqual([["1.2.2026", "Esimerkkivaara 30 kg/m²"]]);
        expect(all(card, ".now .hovered")).toHaveLength(1);
        await press(card, "ArrowDown");
        expect(all(card, ".now .hovered")).toHaveLength(0);
        expect(all(card, ".lane .hovered")).toHaveLength(1);

        // Snow in the forecast is this winter's.
        const snowing = await show(house({ load: "0.3", days: [...bare, ["2026-11-21", 6]] }), "2026-11-20");
        expect(texts(snowing, ".look-legend > span")).toEqual(["Talvi 26–27", "Ennuste"]);
    });

    it("tells of the day pointed at, and goes along the days and the winters with the keys", async () => {
        const card = await show(house({ days: [...DAYS, ["2027-02-13", 54]], readings: [...READINGS, ["2027-02-09", 45]] }));
        await press(card, "ArrowRight");
        expect(popups(card)).toEqual([["10.2.2027", "Lunta 50 kg/m²"]]);
        await press(card, "ArrowLeft");
        expect(popups(card)).toEqual([["9.2.2027", "Lunta 48 kg/m²", "Esimerkkivaara 45 kg/m²"]]);
        await press(card, "ArrowRight", "ArrowRight");
        expect(popups(card)).toEqual([["11.2.2027", "Ennuste 62 kg/m²"]]);
        await press(card, "ArrowDown", "ArrowDown", "ArrowDown");
        expect(popups(card)).toEqual([["1.2.2025", "Esimerkkivaara 90 kg/m²"]]);
        await press(card, "Escape");
        expect(popups(card)).toEqual([]);

        const lane = all(card, ".chart")[1]!;
        lane.getBoundingClientRect = () => ({ left: 0, width: 392 }) as DOMRect;
        lane.firstElementChild!.dispatchEvent(new MouseEvent("pointermove", { clientX: 250, bubbles: true }));
        await settle(card);
        expect(popups(card)).toEqual([["1.3.2026", "Esimerkkivaara 70 kg/m²"]]);
    });

    it("draws the most ever measured when the winter comes to it", async () => {
        const card = await show(house({ load: "188", days: [["2027-02-09", 185], ["2027-02-10", 188], ["2027-02-11", 194]] })); // prettier-ignore
        expect(texts(card, ".record")).toEqual(["Huippu 1981"]);
    });

    it("keeps the days but neither the load nor the forecast once the model hasn't been read lately", async () => {
        const card = await show(house({ load: "unavailable" }));
        expect(all(card, ".reading")).toHaveLength(0);
        expect(texts(card, ".look-sub")).toEqual(["Mökki · lumikuormaa ei saada juuri nyt"]);
        expect(all(card, ".now path.load")).toHaveLength(1);
        expect(all(card, ".now path.ahead")).toHaveLength(0);
        const line = await show(house({ load: "unavailable" }), "2027-02-10", { layout: "line" });
        expect(texts(line, ".look-message-words")).toEqual(["Lumikuormaa ei saada juuri nyt"]);
    });

    it("reads again when a sensor or the day changes, and not for the rest of the house", async () => {
        const home = house();
        const card = await show(home);
        const message = { type: "syke_hydrology/snow_load", entity_id: PLACE, earlier_winters: 5, snow_course_entity: COURSE };
        expect(home.sent).toEqual([message]);
        const change = async (id: string) => {
            home.states = { ...home.states, [id]: { ...home.states[PLACE]!, entity_id: id, last_updated: String(Math.random()) } };
            card.hass = asHass({ ...home });
            await settle(card);
        };
        await change("sun.sun");
        expect(home.sent).toHaveLength(1);
        await change(PLACE);
        await change(COURSE);
        expect(home.sent).toHaveLength(3);
        vi.setSystemTime(new Date("2027-02-11T00:00:05+02:00"));
        await change("sun.sun");
        expect(home.sent).toHaveLength(4);
    });

    it("keeps what it has when a read fails, says so when it has nothing, and tries again in a minute", async () => {
        const home = house({ error: { code: "not_loaded" } });
        const card = await show(home);
        expect(texts(card, ".look-message-words")).toEqual(["Lumikuormaa ei saada juuri nyt"]);
        home.error = undefined;
        await vi.advanceTimersByTimeAsync(60_000);
        await settle(card);
        expect(texts(card, ".reading")).toEqual(["50 kg/m²"]);
        home.error = { code: "not_loaded" };
        home.states = { ...home.states, [PLACE]: { ...home.states[PLACE]!, state: "49", last_updated: "2" } };
        card.hass = asHass({ ...home });
        await settle(card);
        expect(home.sent).toHaveLength(3);
        expect(texts(card, ".reading")).toEqual(["49 kg/m²"]);
        expect(all(card, ".now path.load")).toHaveLength(1);
    });

    it("throws a late answer for the sensor before away, and reads nothing off the page", async () => {
        const home = house();
        const answers: (() => void)[] = [];
        const { callWS } = home;
        home.callWS = async (message) => {
            const answer = await callWS(message);
            await new Promise<void>((resolve) => answers.push(resolve));
            return message.entity_id === PLACE ? answer : { days: [], readings: null, highest: null };
        };
        home.states["sensor.other"] = { ...home.states[PLACE]!, entity_id: "sensor.other" };
        const card = await show(home);
        card.setConfig({ ...CONFIG, entity: "sensor.other" });
        await settle(card);
        answers[1]!();
        answers[0]!();
        await settle(card);
        expect(all(card, ".now path.load")).toHaveLength(0);
        card.remove();
        card.hass = asHass({ ...home, states: { ...home.states, "sensor.other": { ...home.states[PLACE]!, last_updated: "2" } } });
        await settle(card);
        expect(home.sent).toHaveLength(2);
        document.body.append(card);
        await settle(card);
        expect(home.sent).toHaveLength(3);
    });

    it.each([
        ["", undefined, "Valitse lumikuorman anturi kortin asetuksista"],
        ["sensor.gone", undefined, "Lumikuorman anturia ei löydy"],
        [COURSE, { code: "not_supported" }, "Valittu anturi ei ole lumikuorman anturi"],
    ])("says what is wrong with the sensor %s, under a title only when the settings have one", async (entity, error, text) => {
        const card = await show(house({ error }), "2027-02-10", { entity, title: "Katto" });
        expect(texts(card, ".look-message-words")).toEqual([text]);
        expect(texts(card, ".look-title")).toEqual(["Katto"]);
        const line = await show(house({ error }), "2027-02-10", { entity, layout: "line" });
        expect(texts(line, ".look-message-words")).toEqual([text]);
    });

    it("tells apart a course without its sensor, one that can't be read, and none", async () => {
        const gone = await show(house(), "2027-02-10", { snow_course_entity: "sensor.gone" });
        expect(texts(gone, ".footer .pill")).toEqual(["Lumilinjan anturia ei löydy"]);
        expect(texts(gone, ".footer .look-ids")).toEqual(["sensor.gone"]);
        const unread = await show(house({ readings: null }));
        expect(texts(unread, ".footer .pill")).toEqual(["Esimerkkivaara, ei tietoa"]);
        const none = await show(house(), "2027-02-10", { snow_course_entity: undefined });
        expect(all(none, ".footer .pill, .measured")).toHaveLength(0);
        expect(texts(none, ".footer .link")).toEqual(["Syken lumikartta"]);
    });

    it("has nothing of the earlier winters when they are off, not even the last one's line", async () => {
        const home = house({ load: "0", days: [["2026-11-20", 0]] });
        const card = await show(home, "2026-11-20", { show_earlier_winters: false });
        expect(home.sent[0]!.earlier_winters).toBe(0);
        expect(card.getGridOptions()).toMatchObject({ rows: 5, min_rows: 5, max_rows: 5, min_columns: 12 });
        expect(all(card, ".lane, path.ghost")).toHaveLength(0);
        card.setConfig(CONFIG);
        await settle(card);
        expect(home.sent[1]!.earlier_winters).toBe(5);
        expect(all(card, ".lane")).toHaveLength(5);
        expect(card.getGridOptions()).toMatchObject({ rows: 7 });
    });

    it("says why the chart is empty when there are no days on it, but not before they have been read", async () => {
        const days: DayLoad[] = [["2027-08-01", 0], ["2027-08-02", 0]]; // prettier-ignore
        const card = await show(house({ load: "0", days }), "2027-08-01", { snow_course_entity: undefined });
        expect(texts(card, ".now .look-message-words")).toEqual(["Talvi piirtyy tähän marraskuusta alkaen"]);
        expect(all(card, ".now svg")).toHaveLength(0);
        const slow = house({ load: "0" });
        slow.callWS = () => new Promise(() => undefined);
        const waiting = await show(slow);
        expect(texts(waiting, ".now")).toEqual([""]);
    });

    it("speaks English, and takes a name, and a title and an icon of a space or nothing away", async () => {
        const card = await show(house({ language: "en" }), "2027-02-10", { name: "Roof", title: " ", icon: "" });
        expect(texts(card, ".look-sub")).toEqual(["Roof · forecast at most 62 kg/m² 2/11"]);
        expect(texts(card, ".look-title")).toEqual([""]);
        expect(all(card, ".look-disc")).toHaveLength(0);
    });

    it("needs known values", () => {
        const set = (config: Record<string, unknown>) => () =>
            document.createElement("syke-snow-load-card").setConfig({ ...CONFIG, ...config });
        expect(set({ entity: 5 })).toThrow();
        expect(set({ snow_course_entity: ["sensor.a"] })).toThrow();
        expect(set({ layout: "tiny" })).toThrow(/layout/);
        expect(set({ show_earlier_winters: "no" })).toThrow(/show_earlier_winters/);
        expect(set({ layout: "line", show_earlier_winters: false })).not.toThrow();
    });

    it("is offered with the first snow load, which the hydrology card isn't offered with", () => {
        const Card = customElements.get("syke-snow-load-card") as typeof SykeSnowLoadCard;
        expect(Card.getStubConfig(asHass(house()))).toEqual({ entity: PLACE });
        expect(cardEntities(asHass(house()))).toEqual([COURSE]);
    });
});

describe("the line", () => {
    const widthOf = (card: SykeSnowLoadCard, selector: string) => all(card, selector).map((it) => it.style.cssText.replace(/\s/g, ""));

    it("has the load, its forecast and a meter of both, with the newest and the highest measurement marked", async () => {
        const home = house();
        const card = await show(home, "2027-02-10", { layout: "line" });
        expect(home.sent[0]!.earlier_winters).toBe(0);
        expect(card.getGridOptions()).toMatchObject({ rows: 1, min_columns: 6 });
        expect(texts(card, ".look-line-main")).toEqual(["50 kg/m²"]);
        expect(texts(card, ".look-rest-long")).toEqual(["Enintään 62 kg/m² 11.2."]);
        expect(texts(card, ".look-rest-short")).toEqual(["62 11.2."]);
        expect(all(card, ".look-line")[0]!.getAttribute("aria-label")).toBe(
            "Lumikuorma, 50 kg/m², Enintään 62 kg/m² 11.2., Esimerkkivaara 38 kg/m² 1.2., Esimerkkivaara enimmillään 190 kg/m² 15.3.1981",
        );
        expect(widthOf(card, ".fill")).toEqual(["width:20.0%;", "left:20.0%;width:4.8%;"]);
        expect(widthOf(card, ".mark")).toEqual(["left:calc(76.0%-1px);", "left:calc(15.2%-1px);"]);
    });

    it("tells in a popup by the mouse what the meter's parts are, until the pointer leaves or the line is opened", async () => {
        const card = await show(house(), "2027-02-10", { layout: "line" });
        const line = all(card, ".look-line")[0]!;
        const point = (type: string, pointerType = "mouse", clientX = 300) =>
            line.dispatchEvent(Object.assign(new Event(type), { pointerType, clientX }));
        const lineAt = (top: number) => vi.spyOn(line, "getBoundingClientRect").mockReturnValue({ top, bottom: top + 54 } as DOMRect);
        const tip = all(card, ".line-tip")[0]!;
        expect(texts(card, ".line-tip > div")).toEqual([
            "Mökki",
            "Lumikuorma50 kg/m²",
            "Ennuste 11.2.62 kg/m²",
            "Esimerkkivaara 1.2.38 kg/m²",
            "Huippu 1981190 kg/m²",
        ]);
        point("pointerenter", "touch");
        expect(open.has(tip)).toBe(false);
        vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);
        vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(80);
        lineAt(300);
        point("pointerenter");
        expect(open.has(tip)).toBe(true);
        expect([tip.style.left, tip.style.top]).toEqual(["200px", "214px"]);
        // It stays inside the window, and goes under a line that is at the window's top.
        lineAt(60);
        point("pointermove", "mouse", window.innerWidth - 20);
        expect([tip.style.left, tip.style.top]).toEqual([`${window.innerWidth - 208}px`, "120px"]);
        point("pointerleave");
        expect(open.has(tip)).toBe(false);
        point("pointerenter");
        line.click();
        expect(open.has(tip)).toBe(false);
    });

    it("has only the load in the popup when that is all there is, and says when the course has no measurements", async () => {
        const bare = await show(house({ days: [["2027-02-10", 50]] }), "2027-02-10", { layout: "line", snow_course_entity: undefined }); // prettier-ignore
        expect(texts(bare, ".tip-row")).toEqual(["Lumikuorma50 kg/m²"]);
        const early = await show(house(), "2026-11-20", { layout: "line" });
        expect(texts(early, ".tip-row").slice(-2)).toEqual(["Esimerkkivaara, ei vielä mittauksia", "Huippu 1981190 kg/m²"]);
    });

    it("shows what is melting, and nothing of a measurement from two months ago", async () => {
        const days: DayLoad[] = [["2027-04-10", 50], ["2027-04-11", 25]]; // prettier-ignore
        const card = await show(house({ days }), "2027-04-10", { layout: "line" });
        expect(widthOf(card, ".fill")).toEqual(["width:10.0%;", "left:10.0%;width:10.0%;"]);
        expect(all(card, ".mark.latest")).toHaveLength(0);
        expect(all(card, ".look-rest-short ha-icon")[0]!.getAttribute("icon")).toBe("mdi:arrow-down-thin");
    });

    it("reaches further than its scale only for something that is more", async () => {
        const card = await show(house({ load: "300", days: [["2027-02-10", 300], ["2027-02-11", 320]] }), "2027-02-10", { layout: "line" }); // prettier-ignore
        expect(widthOf(card, ".fill")).toEqual(["width:93.8%;", "left:93.8%;width:6.3%;"]);
    });

    it("opens the whole card over itself, which follows the house and closes from its button", async () => {
        const home = house();
        const card = await show(home, "2027-02-10", { layout: "line", title: "Katto" });
        all(card, ".look-line")[0]!.click();
        const inner = card.shadowRoot!.querySelector("syke-snow-load-card")!;
        await settle(inner);
        expect(all(card, "dialog")[0]!.hasAttribute("open")).toBe(true);
        expect(texts(inner, ".look-title")).toEqual(["Katto"]);
        expect(all(inner, ".lane")).toHaveLength(5);
        home.states = { ...home.states, [PLACE]: { ...home.states[PLACE]!, state: "51", last_updated: "2" } };
        card.hass = asHass({ ...home });
        await settle(card);
        await settle(inner);
        expect(texts(inner, ".reading")).toEqual(["51 kg/m²"]);
        all(inner, ".close")[0]!.click();
        await settle(card);
        expect(card.shadowRoot!.querySelector("syke-snow-load-card")).toBeNull();
    });
});
