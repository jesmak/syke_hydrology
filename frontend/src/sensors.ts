/** The integration's sensors as the frontend's entity registry has them: what each measures, and its station's others. */
import type { HomeAssistant } from "./hass";
import type { Parts } from "./size";
import type { SykeCardConfig } from "./types";

const PLATFORM = "syke_hydrology";

/** The sensors of a station's ice, its freeze-up and break-up included. Any of them draws the ice. */
const ICE_KEYS = [
    "ice_thickness",
    "clear_ice_thickness",
    "snow_ice_thickness",
    "snow_on_ice",
    "ice_bearing",
    "ice_bearing_class",
    "ice_measured",
    "ice_measurement_old",
    "freeze_up",
    "permanent_ice",
    "open_water_clear",
    "break_up",
];

/** The measurements first, in the order a station's device lists them, then the ice. */
const FIRST = ["water_level", "discharge", "surface_temperature", "ice_bearing_class"];

/** The integration's sensors the card draws, the measurements' own first. */
export function cardEntities(hass: HomeAssistant): string[] {
    const ours = Object.values(hass.entities ?? {}).filter(
        (entry) => entry?.platform === PLATFORM && entry.entity_id.startsWith("sensor.") && hass.states[entry.entity_id],
    );
    const rank = (key: string | null | undefined) => {
        const index = FIRST.indexOf(key ?? "");
        return index === -1 ? FIRST.length : index;
    };
    return (
        ours
            // A snow load has a card of its own.
            .filter((entry) => !entry?.translation_key?.endsWith("_average") && entry?.translation_key !== "snow_load")
            .sort((a, b) => rank(a?.translation_key) - rank(b?.translation_key))
            .map((entry) => entry?.entity_id ?? "")
    );
}

/** What a sensor measures, such as `water_level`, for its long-term average too. */
export function measurementOf(hass: HomeAssistant | undefined, entity: string | undefined): string | undefined {
    return hass?.entities?.[entity ?? ""]?.translation_key?.replace(/_average$/, "");
}

export function isIce(hass: HomeAssistant | undefined, entity: string | undefined): boolean {
    return ICE_KEYS.includes(measurementOf(hass, entity) ?? "");
}

/** Each registry's stations already looked up, by the sensor. */
const found = new WeakMap<object, Map<string, string[]>>();

/**
 * The sensor and the others of its station, found through its device in the registry. They are looked up again only when
 * the registry changes, as it can have thousands of entities and this is asked at every state change.
 */
export function stationEntities(hass: HomeAssistant | undefined, entity: string): string[] {
    const entities = hass?.entities;
    const device = entities?.[entity]?.device_id;
    if (!entities || !device) {
        return [entity];
    }
    const stations = found.get(entities) ?? new Map<string, string[]>();
    found.set(entities, stations);
    let station = stations.get(entity);
    if (!station) {
        const others = Object.values(entities).flatMap((entry) =>
            entry && entry.device_id === device && entry.entity_id !== entity ? [entry.entity_id] : [],
        );
        station = [entity, ...others];
        stations.set(entity, station);
    }
    return station;
}

/** The station's sensor of the key, such as `freeze_up`. */
export function stationSensor(hass: HomeAssistant | undefined, entity: string, key: string): string | undefined {
    return stationEntities(hass, entity).find((id) => hass?.entities?.[id]?.translation_key === key);
}

/**
 * The parts the card has, from its configuration and what its station measures. Some stations record only the ice's
 * thickness and some only its dates, so each has only its own part.
 */
export function partsOf(hass: HomeAssistant | undefined, config: Partial<SykeCardConfig>): Parts {
    const entity = config.entity ?? "";
    if (!isIce(hass, entity)) {
        return { tiles: config.show_tiles !== false, layers: false, season: false, ice: false };
    }
    return {
        ice: true,
        tiles: false,
        layers: config.show_layers !== false && stationSensor(hass, entity, "ice_bearing_class") !== undefined,
        season: config.show_season !== false && ["freeze_up", "break_up"].some((key) => stationSensor(hass, entity, key) !== undefined),
    };
}
