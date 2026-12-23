"""SYKE hydrology: water levels, discharge, water temperature, ice and snow from the Finnish Environment Institute.

Each config entry is one station with the measurements added at it, read by one coordinator. A station is the places
Syke measures under one name in one municipality, each place one quantity. A place with a snow load is an entry too,
read from Syke's snow model.
"""

from __future__ import annotations

import logging

from homeassistant.const import Platform
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.typing import ConfigType

from . import long_term, websocket
from .api import SykeError
from .card import async_add_card_resources, async_remove_card_resources, async_serve_cards
from .const import DOMAIN
from .coordinator import SykeConfigEntry, SykeCoordinator
from .history import WRITE_AGAIN_AFTER, async_write_history
from .sensor import entity_keys, history_of
from .snow_load import async_remove_place, async_setup_place, is_snow_load

_LOGGER = logging.getLogger(__name__)

PLATFORMS = [Platform.BINARY_SENSOR, Platform.SENSOR]
PLACE_PLATFORMS = [Platform.SENSOR]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serves the cards and answers what they ask, for every station and place."""
    await async_serve_cards(hass)
    websocket.async_register(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: SykeConfigEntry) -> bool:
    if is_snow_load(entry):
        await async_setup_place(hass, entry)
        await hass.config_entries.async_forward_entry_setups(entry, PLACE_PLATFORMS)
        await _async_add_cards(hass)
        return True

    coordinator = SykeCoordinator(hass, entry)
    await coordinator.async_config_entry_first_refresh()
    try:
        await long_term.async_load(hass, coordinator)
    except SykeError as err:
        raise ConfigEntryNotReady(f"Could not read the long-term averages: {err}") from err
    entry.runtime_data = coordinator

    # The sensors of a measurement that was removed from the station go with it.
    registry = er.async_get(hass)
    kept = {f"{entry.unique_id}_{key}" for key in entity_keys(coordinator.quantities)}
    for entity in er.async_entries_for_config_entry(registry, entry.entry_id):
        if entity.unique_id not in kept:
            registry.async_remove(entity.entity_id)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await _async_add_cards(hass)

    again: CALLBACK_TYPE | None = None

    async def write(*_: object) -> None:
        await async_write_history(hass, history_of(hass, coordinator))

    reading = False

    async def new_year() -> None:
        nonlocal reading
        try:
            await long_term.async_read(hass, coordinator)
        except SykeError as err:
            _LOGGER.warning("Could not read the long-term averages of %s, trying again in an hour: %s", entry.title, err)
            return
        finally:
            reading = False
        coordinator.async_update_listeners()
        await write()

    @callback
    def changed() -> None:
        nonlocal again, reading
        if coordinator.last_update_success and not reading and not long_term.current(coordinator):
            # The year changed, so the averages are of the thirty years before the last one.
            reading = True
            entry.async_create_task(hass, new_year())
        if not coordinator.changed or not coordinator.last_update_success:
            return
        coordinator.changed = False
        entry.async_create_task(hass, write())
        if again is not None:
            again()
        again = async_call_later(hass, WRITE_AGAIN_AFTER, write)

    entry.async_on_unload(coordinator.async_add_listener(changed))
    entry.async_on_unload(lambda: again() if again else None)
    # The sensors have their states once the platforms are set up, and the first refresh changed everything.
    changed()
    return True


async def _async_add_cards(hass: HomeAssistant) -> None:
    # Once a start, not once a station, so a resource set in YAML is warned about once. Marked only once it is done,
    # so a station set up after a failure tries again.
    if not hass.data.setdefault(DOMAIN, {}).get("card_resources"):
        await async_add_card_resources(hass)
        hass.data[DOMAIN]["card_resources"] = True


async def async_remove_entry(hass: HomeAssistant, entry: SykeConfigEntry) -> None:
    await (async_remove_place if is_snow_load(entry) else long_term.async_remove)(hass, entry)
    # The cards go with the last station or place.
    if not [other for other in hass.config_entries.async_entries(DOMAIN) if other.entry_id != entry.entry_id]:
        await async_remove_card_resources(hass)
        # A station added again before a restart adds it back.
        hass.data.get(DOMAIN, {}).pop("card_resources", None)


async def async_unload_entry(hass: HomeAssistant, entry: SykeConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLACE_PLATFORMS if is_snow_load(entry) else PLATFORMS)
