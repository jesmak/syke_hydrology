"""Syke's snow model: the weight of the snow on the ground, square kilometre by square kilometre.

It is a layer on Syke's GeoServer, which has a map for each day, about a week back and a week ahead. The service answers
an error with status 200 and an XML body, and a range of days with one value that doesn't tell its day, so each day is
asked on its own.
"""

from __future__ import annotations

import json
import math
import re
from datetime import date, timedelta

import aiohttp

from .api import TIMEOUT, SykeError

WMS_URL = "https://paikkatiedot.ymparisto.fi/geoserver/vespa/finnlumi_absoluteValue/wms"
LAYER = "finnlumi_absoluteValue"

# The sea has no value, nor do small islands, so one is looked for around the place, in steps of half a square.
STEP_KM = 0.5
REACH_KM = 3
KM_IN_DEGREE = 111.2
# Half of the area asked about, in degrees. Asked for a whole square, the service answers with the one beside it.
POINT = 0.00001

_DAYS = re.compile(r'<Dimension name="time"[^>]*>(\d{4}-\d\d-\d\d)T00:00:00\.000Z/(\d{4}-\d\d-\d\d)T00:00:00\.000Z/P1D<')


def points_around(latitude: float, longitude: float) -> list[tuple[float, float]]:
    """The place and the points of a grid within REACH_KM of it, the nearest first, as latitude and longitude."""
    steps = range(-int(REACH_KM / STEP_KM), int(REACH_KM / STEP_KM) + 1)
    offsets = [(north * STEP_KM, east * STEP_KM) for north in steps for east in steps]
    near = sorted((offset for offset in offsets if math.hypot(*offset) <= REACH_KM), key=lambda offset: math.hypot(*offset))
    east_degree = KM_IN_DEGREE * math.cos(math.radians(latitude))
    return [(round(latitude + north / KM_IN_DEGREE, 5), round(longitude + east / east_degree, 5)) for north, east in near]


class SnowModelClient:
    def __init__(self, session: aiohttp.ClientSession) -> None:
        self._session = session

    async def _get(self, request: str, version: str, **params: str | int) -> str:
        try:
            async with self._session.get(
                WMS_URL, params={"service": "WMS", "version": version, "request": request, **params}, timeout=TIMEOUT
            ) as response:
                if response.status != 200:
                    raise SykeError(f"Syke's snow model answered {response.status} to {request}")
                return await response.text()
        except (aiohttp.ClientError, TimeoutError, ValueError) as err:
            raise SykeError(f"Could not read Syke's snow model: {err}") from err

    async def async_days(self) -> list[date]:
        """The days the model has a map for, oldest first."""
        # Version 1.1.1 tells the days in another element.
        found = _DAYS.search(await self._get("GetCapabilities", "1.3.0"))
        if found is None:
            raise SykeError("Syke's snow model didn't tell which days it has")
        first, last = (date.fromisoformat(day) for day in found.groups())
        return [first + timedelta(days=days) for days in range((last - first).days + 1)]

    async def async_load(self, latitude: float, longitude: float, day: date) -> float | None:
        """The snow's weight at the place on the day, in kg/m². None where the model has no value, such as at sea."""
        body = await self._get(
            "GetFeatureInfo",
            # Version 1.3.0 has the latitude first in the area.
            "1.1.1",
            layers=LAYER,
            query_layers=LAYER,
            styles="",
            srs="EPSG:4326",
            bbox=f"{longitude - POINT:.5f},{latitude - POINT:.5f},{longitude + POINT:.5f},{latitude + POINT:.5f}",
            width=1,
            height=1,
            x=0,
            y=0,
            info_format="application/json",
            # Without a day the answer is for the last one of the forecast.
            time=f"{day.isoformat()}T00:00:00.000Z",
        )
        if 'code="InvalidDimensionValue"' in body:
            return None
        try:
            features = json.loads(body)["features"]
            value = float(features[0]["properties"]["GRAY_INDEX"]) if features else -1.0
        except (KeyError, IndexError, TypeError, ValueError) as err:
            raise SykeError(f"Unexpected answer from Syke's snow model: {body[:200]}") from err
        # A square without a value has -999, and outside the map there is no feature.
        return value if value >= 0 else None

    async def async_nearest(self, latitude: float, longitude: float) -> tuple[float, float] | None:
        """The nearest point with a value, as latitude and longitude, or None when there is none within REACH_KM."""
        day = (await self.async_days())[0]
        for point in points_around(latitude, longitude):
            if await self.async_load(*point, day) is not None:
                return point
        return None
