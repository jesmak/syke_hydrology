"""Reading Syke's snow model from its map service."""

from __future__ import annotations

from datetime import date

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from pytest_homeassistant.test_util.aiohttp import AiohttpClientMocker

from custom_components.syke_hydrology.api import SykeError
from custom_components.syke_hydrology.snow_model import REACH_KM, WMS_URL, SnowModelClient, points_around

DAYS = (
    '<Dimension name="time" default="2027-02-16T00:00:00Z" units="ISO8601">'
    "2027-02-02T00:00:00.000Z/2027-02-16T00:00:00.000Z/P1D</Dimension>"
)
MISSING_DAY = '<ServiceExceptionReport><ServiceException code="InvalidDimensionValue" locator="time"/></ServiceExceptionReport>'
FAULT = '<ServiceExceptionReport><ServiceException code="LayerNotDefined" locator="layers"/></ServiceExceptionReport>'
KUOPIO = (62.8925, 27.6783)


def load(value: float) -> str:
    return f'{{"type":"FeatureCollection","features":[{{"type":"Feature","properties":{{"GRAY_INDEX":{value}}}}}]}}'


@pytest.fixture
def client(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> SnowModelClient:
    return SnowModelClient(async_get_clientsession(hass))


async def test_the_days_are_those_from_the_first_to_the_last(client, aioclient_mock: AiohttpClientMocker) -> None:
    aioclient_mock.get(WMS_URL, text=DAYS)
    days = await client.async_days()
    assert (days[0], days[-1], len(days)) == (date(2027, 2, 2), date(2027, 2, 16), 15)


@pytest.mark.parametrize(
    ("answer", "expected"),
    [
        (load(41.25), 41.25),
        (load(0), 0.0),
        # At sea.
        (load(-999), None),
        # Outside the map.
        ('{"type":"FeatureCollection","features":[]}', None),
        (MISSING_DAY, None),
    ],
)
async def test_a_place_has_a_load_or_none(client, aioclient_mock: AiohttpClientMocker, answer, expected) -> None:
    aioclient_mock.get(WMS_URL, text=answer)
    assert await client.async_load(*KUOPIO, date(2027, 2, 10)) == expected
    asked = aioclient_mock.mock_calls[0][1].query
    assert asked["time"] == "2027-02-10T00:00:00.000Z"
    assert asked["bbox"] == "27.67829,62.89249,27.67831,62.89251"


@pytest.mark.parametrize("answer", [FAULT, "<html>Out of order</html>", '{"features":[{"properties":{}}]}', "[]"])
async def test_an_error_with_status_200_fails_loudly(client, aioclient_mock: AiohttpClientMocker, answer) -> None:
    aioclient_mock.get(WMS_URL, text=answer)
    with pytest.raises(SykeError):
        await client.async_load(*KUOPIO, date(2027, 2, 10))
    with pytest.raises(SykeError):
        await client.async_days()


async def test_an_error_status_fails_loudly(client, aioclient_mock: AiohttpClientMocker) -> None:
    aioclient_mock.get(WMS_URL, status=503, text="")
    with pytest.raises(SykeError, match="503"):
        await client.async_days()


def test_the_points_around_start_from_the_place_and_go_outwards() -> None:
    points = points_around(*KUOPIO)
    assert points[0] == KUOPIO

    def away(point: tuple[float, float]) -> float:
        # A degree of longitude is 50.7 km at this latitude.
        return (((point[0] - KUOPIO[0]) * 111.2) ** 2 + ((point[1] - KUOPIO[1]) * 50.7) ** 2) ** 0.5

    distances = [away(point) for point in points]
    assert distances == pytest.approx(sorted(distances), abs=0.02)
    assert distances[1:5] == pytest.approx([0.5] * 4, abs=0.01)
    assert distances[-1] == pytest.approx(REACH_KM, abs=0.02)


async def test_the_nearest_point_with_a_value_is_found(client, aioclient_mock: AiohttpClientMocker, monkeypatch) -> None:
    aioclient_mock.get(WMS_URL, text=DAYS)
    points = points_around(*KUOPIO)
    asked = []

    async def on_land(latitude: float, longitude: float, day: date) -> float | None:
        asked.append((latitude, longitude))
        return 0.0 if (latitude, longitude) in points[7:] else None

    monkeypatch.setattr(client, "async_load", on_land)
    assert await client.async_nearest(*KUOPIO) == points[7], "no snow is a value too"
    assert asked == points[:8]

    points = []
    assert await client.async_nearest(*KUOPIO) is None
