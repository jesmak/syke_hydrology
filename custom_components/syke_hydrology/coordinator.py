"""Reading a station's places from Syke once an hour."""

from __future__ import annotations

import asyncio
import logging
from dataclasses import replace
from datetime import date, timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .api import Place, Quantity, Row, SykeClient, SykeError
from .averages import WINTER_STARTS, Averages
from .const import CONF_PLACES, DOMAIN, UPDATE_INTERVAL
from .measurements import StationData

_LOGGER = logging.getLogger(__name__)

# The rows kept: a year back, which is also how far the statistics are filled in. The card's ice reaches further.
HISTORY = timedelta(days=366)
# How far back each refresh reads again after the first. Syke adds an ice or snow measurement days after it was made,
# and may correct a day's value later.
REREAD = timedelta(days=60)

type SykeConfigEntry = ConfigEntry[SykeCoordinator]


def places_of(entry: ConfigEntry) -> list[Place]:
    return [
        Place(id=place["id"], quantity=Quantity(place["quantity"]), name=place["name"], municipality=place["municipality"])
        for place in entry.data[CONF_PLACES]
    ]


class SykeCoordinator(DataUpdateCoordinator[StationData]):
    config_entry: SykeConfigEntry

    def __init__(self, hass: HomeAssistant, entry: SykeConfigEntry) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=f"{DOMAIN} {entry.title}", update_interval=UPDATE_INTERVAL)
        self.client = SykeClient(async_get_clientsession(hass))
        self.places = places_of(entry)
        self.averages = Averages()
        # Set when the rows changed, so the statistics are filled in again.
        self.changed = False
        # A snow course's readings of every year, once the snow load card has asked for them.
        self.earlier_snow: list[Row] | None = None

    @property
    def quantities(self) -> set[Quantity]:
        return {place.quantity for place in self.places}

    async def async_snow_course(self) -> list[Row]:
        """Every reading there is of the station's snow course, oldest first. Raises SykeError."""
        course = next(place for place in self.places if place.quantity is Quantity.SNOW_COURSE)
        latest = self.data.rows[Quantity.SNOW_COURSE]
        since = dt_util.now().date() - HISTORY
        if self.earlier_snow is None:
            # Those older than what each refresh keeps don't change, so they are read once.
            self.earlier_snow = await self.client.async_rows(course, date(1900, 1, 1))
        return [row for row in self.earlier_snow if row.day < since] + [row for row in latest if row.day >= since]

    async def _async_update_data(self) -> StationData:
        today = dt_util.now().date()
        old = self.data or StationData()
        year_back = today - HISTORY
        # The card draws last winter's ice beside this winter's, so the ice is read from last winter's start.
        winter = today.year if today.month >= WINTER_STARTS else today.year - 1
        ice_back = min(year_back, date(winter - 1, WINTER_STARTS, 1))
        oldest = [ice_back if place.quantity is Quantity.ICE else year_back for place in self.places]
        since = [today - REREAD if self.data else back for back in oldest]
        try:
            fetched = await asyncio.gather(*(self.client.async_rows(place, day) for place, day in zip(self.places, since, strict=True)))
            level = old.level
            water = next((place for place in self.places if place.quantity == Quantity.WATER_LEVEL), None)
            if water is not None and self.data is None:
                level = await self.client.async_level(water.id)
        except SykeError as err:
            raise UpdateFailed(str(err)) from err

        rows: dict[Quantity, list[Row]] = {}
        ice = old.ice_since_last_winter
        for place, new, day, back in zip(self.places, fetched, since, oldest, strict=True):
            if place.quantity is Quantity.ICE:
                ice = merge(ice, new, day, back)
                rows[place.quantity] = [row for row in ice if row.day >= year_back]
            else:
                rows[place.quantity] = merge(old.rows.get(place.quantity, []), new, day, back)
        data = replace(old, rows=rows, level=level, ice_since_last_winter=ice)
        self.changed = self.data is None or rows != old.rows
        return data


def merge(old: list[Row], new: list[Row], since: date, oldest: date) -> list[Row]:
    """The rows read before the day the new ones start from, then the new ones, without those older than the oldest day."""
    return [row for row in old if oldest <= row.day < since] + [row for row in new if row.day >= oldest]
