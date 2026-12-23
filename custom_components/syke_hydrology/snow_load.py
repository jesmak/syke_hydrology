"""The snow load at a place: Syke's snow model read a few times a day, and the days it has given kept.

The model has only about a week of past days, so each day is kept in the integration's own store as long as the card
draws its winter.
"""

from __future__ import annotations

import asyncio
import logging
from datetime import date, datetime, timedelta
from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_LATITUDE, CONF_LONGITUDE
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import CoordinatorEntity, DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .api import SykeError
from .averages import WINTER_STARTS
from .const import DOMAIN
from .snow_model import SnowModelClient

_LOGGER = logging.getLogger(__name__)

SNOW_LOAD = "snow_load"
UNIT = "kg/m²"
ATTRIBUTION = "Snow load map / Source: Finnish Environment Institute (Syke), CC BY 4.0"

# Each day of the model is a request of its own, and its maps change about once a day.
UPDATE_INTERVAL = timedelta(hours=3)
# How soon a failed read is tried again. The first request of a read is one, so an outage isn't asked much.
RETRY = timedelta(minutes=15)
# How long the days read are gone by when the model can't be read. After that the forecast in them is too old.
FRESH = timedelta(days=1)
# The winters kept before the one going on, which the card has a lane for each.
EARLIER_WINTERS = 5

STORAGE_VERSION = 1

type SnowLoadConfigEntry = ConfigEntry[SnowLoadCoordinator]


def is_snow_load(entry: ConfigEntry) -> bool:
    """Whether the entry is a place with a snow load. The others are measuring stations."""
    return CONF_LATITUDE in entry.data


def winter_start(day: date, earlier: int = 0) -> date:
    """The first day of the winter the day is in, or of the one so many winters before it."""
    return date((day.year if day.month >= WINTER_STARTS else day.year - 1) - earlier, WINTER_STARTS, 1)


def _store(hass: HomeAssistant, entry: ConfigEntry) -> Store[dict[str, float]]:
    return Store(hass, STORAGE_VERSION, f"{DOMAIN}.snow_load.{entry.entry_id}")


class SnowLoadCoordinator(DataUpdateCoordinator[dict[date, float]]):
    """The snow load by day, oldest first: the days kept, today and the forecast."""

    config_entry: SnowLoadConfigEntry

    def __init__(self, hass: HomeAssistant, entry: SnowLoadConfigEntry) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=f"{DOMAIN} {entry.title}", update_interval=UPDATE_INTERVAL)
        self.client = SnowModelClient(async_get_clientsession(hass))
        self.store = _store(hass, entry)
        self.kept: dict[date, float] = {}
        self.read: datetime | None = None

    async def async_load_kept(self) -> None:
        self.kept = {date.fromisoformat(day): load for day, load in (await self.store.async_load() or {}).items()}
        self.data = dict(self.kept)

    async def _async_update_data(self) -> dict[date, float]:
        latitude, longitude = self.config_entry.data[CONF_LATITUDE], self.config_entry.data[CONF_LONGITUDE]
        try:
            days = await self.client.async_days()
            loads = await asyncio.gather(*(self.client.async_load(latitude, longitude, day) for day in days))
        except SykeError as err:
            # A coordinator tells only of the first failure in a row, and it is during the later ones that the days age.
            self.async_update_listeners()
            raise UpdateFailed(str(err), retry_after=RETRY.total_seconds()) from err
        found = {day: load for day, load in zip(days, loads, strict=True) if load is not None}
        today = dt_util.now().date()
        # A day is kept once it has come, so a forecast that was never read again doesn't pass for a past day.
        kept = {**self.kept, **{day: round(load, 1) for day, load in found.items() if day <= today}}
        kept = {day: load for day, load in sorted(kept.items()) if day >= winter_start(today, EARLIER_WINTERS)}
        if kept != self.kept:
            self.kept = kept
            await self.store.async_save({day.isoformat(): load for day, load in kept.items()})
        self.read = dt_util.utcnow()
        return {**kept, **{day: round(load, 1) for day, load in found.items() if day > today}}

    @property
    def today(self) -> float | None:
        """Today's load, as long as the model has been read lately."""
        if self.read is None or dt_util.utcnow() - self.read > FRESH:
            return None
        return self.data.get(dt_util.now().date())


async def async_setup_place(hass: HomeAssistant, entry: SnowLoadConfigEntry) -> None:
    coordinator = SnowLoadCoordinator(hass, entry)
    await coordinator.async_load_kept()
    if coordinator.kept:
        # A place with days kept is set up even when the model can't be read, as the card still draws them.
        await coordinator.async_refresh()
    else:
        await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator

    @callback
    def new_day(_: datetime) -> None:
        coordinator.async_update_listeners()

    # The new day's load is already known, from the forecast.
    entry.async_on_unload(async_track_time_change(hass, new_day, hour=0, minute=0, second=0))


async def async_remove_place(hass: HomeAssistant, entry: SnowLoadConfigEntry) -> None:
    await _store(hass, entry).async_remove()


class SnowLoadSensor(CoordinatorEntity[SnowLoadCoordinator], SensorEntity):
    _attr_has_entity_name = True
    _attr_attribution = ATTRIBUTION
    _attr_translation_key = SNOW_LOAD
    _attr_native_unit_of_measurement = UNIT
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_suggested_display_precision = 0
    _unrecorded_attributes = frozenset({"forecast"})

    def __init__(self, coordinator: SnowLoadCoordinator) -> None:
        super().__init__(coordinator)
        entry = coordinator.config_entry
        self._attr_unique_id = f"{entry.unique_id}_{SNOW_LOAD}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, str(entry.unique_id))}, name=entry.title, manufacturer="Syke", entry_type=DeviceEntryType.SERVICE
        )

    @property
    def available(self) -> bool:
        # One failed read doesn't make the days read before it wrong.
        return self.native_value is not None

    @property
    def native_value(self) -> float | None:
        return self.coordinator.today

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        today = dt_util.now().date()
        return {"forecast": [{"date": day.isoformat(), "load": load} for day, load in self.coordinator.data.items() if day > today]}
