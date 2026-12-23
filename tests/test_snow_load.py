"""A place's snow load: added from the map, read from the model, kept, and handed to its card."""

from __future__ import annotations

from collections.abc import Generator
from datetime import date, datetime, timedelta
from unittest.mock import AsyncMock, patch

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.util import dt as dt_util
from pytest_homeassistant.common import MockConfigEntry, async_fire_time_changed

from custom_components.syke_hydrology.api import Place, Quantity, Row, SykeError
from custom_components.syke_hydrology.const import DOMAIN

from .conftest import TODAY, station_entry

SENSOR = "sensor.mokki_snow_load"
COURSE = "sensor.esimerkkivaara_snow_water_equivalent"
POINT = {"latitude": 62.9, "longitude": 27.7}


def day(offset: int) -> date:
    return TODAY + timedelta(days=offset)


@pytest.fixture(autouse=True)
async def helsinki(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    await hass.config.async_set_time_zone("Europe/Helsinki")
    freezer.move_to(datetime.combine(TODAY, datetime.min.time(), tzinfo=dt_util.get_default_time_zone()) + timedelta(hours=12))


@pytest.fixture
def model() -> Generator[AsyncMock]:
    """Syke's snow model, answering with `loads` by day. Its days are those of the loads."""
    with patch("custom_components.syke_hydrology.snow_load.SnowModelClient", autospec=True) as client_class:
        client = client_class.return_value
        client.loads = {day(offset): 50.04 + offset for offset in range(-8, 7)}

        async def load(latitude: float, longitude: float, day: date) -> float | None:
            assert (latitude, longitude) == (62.9, 27.7)
            return client.loads[day]

        client.async_days.side_effect = lambda: list(client.loads)
        client.async_load.side_effect = load
        yield client


async def set_up(hass: HomeAssistant) -> MockConfigEntry:
    entry = MockConfigEntry(domain=DOMAIN, title="Mökki", unique_id="snow_load_62.9_27.7", data=POINT, entry_id="place")
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def set_up_course(hass: HomeAssistant, syke) -> MockConfigEntry:
    syke.rows[9301] = [
        Row(date(1981, 3, 15), 190.0, None),
        Row(date(2024, 3, 1), 80.0, None),
        Row(date(2026, 2, 1), 60.0, None),
        Row(date(2027, 2, 1), 40.0, None),
    ]
    entry = station_entry(hass, [Place(9301, Quantity.SNOW_COURSE, "Esimerkkivaara", "Kuopio")])
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def later(hass: HomeAssistant, freezer: FrozenDateTimeFactory, **time: int) -> None:
    freezer.tick(timedelta(**time))
    async_fire_time_changed(hass)
    await hass.async_block_till_done(wait_background_tasks=True)


async def ask(hass: HomeAssistant, client, entity_id: str = SENSOR, **more) -> dict:
    await client.send_json_auto_id({"type": "syke_hydrology/snow_load", "entity_id": entity_id, **more})
    return await client.receive_json()


async def test_the_sensor_has_todays_load_and_the_forecast(hass: HomeAssistant, model) -> None:
    await set_up(hass)
    state = hass.states.get(SENSOR)
    assert float(state.state) == 50.0
    assert state.attributes["unit_of_measurement"] == "kg/m²"
    assert state.attributes["forecast"][0] == {"date": "2027-02-11", "load": 51.0}
    assert [each["date"] for each in state.attributes["forecast"]] == [day(offset).isoformat() for offset in range(1, 7)]


async def test_the_new_day_starts_with_what_was_forecast(hass: HomeAssistant, freezer, model) -> None:
    await set_up(hass)
    await later(hass, freezer, hours=11, minutes=59)
    assert float(hass.states.get(SENSOR).state) == 50.0
    model.async_days.reset_mock()
    await later(hass, freezer, minutes=2)
    # By midnight alone, as a read would tell the sensor too.
    model.async_days.assert_not_called()
    state = hass.states.get(SENSOR)
    assert float(state.state) == 51.0
    assert state.attributes["forecast"][0]["date"] == day(2).isoformat()


async def test_a_model_that_is_down_is_gone_by_for_a_day(hass: HomeAssistant, freezer, model) -> None:
    await set_up(hass)
    model.async_days.side_effect = SykeError("down")
    await later(hass, freezer, hours=23)
    assert float(hass.states.get(SENSOR).state) == 51.0
    await later(hass, freezer, hours=4)
    assert hass.states.get(SENSOR).state == "unavailable"

    model.async_days.side_effect = lambda: list(model.loads)
    await later(hass, freezer, hours=4)
    assert float(hass.states.get(SENSOR).state) == 51.0


async def test_the_days_are_kept_after_the_model_has_dropped_them(hass: HomeAssistant, hass_storage, freezer, model) -> None:
    entry = await set_up(hass)
    # Ten days with nothing read, so the forecasts of the first read are past, and never read as past days.
    model.async_days.side_effect = SykeError("down")
    await later(hass, freezer, days=20)
    model.loads = {day(offset): 10.0 for offset in range(12, 27)}
    model.async_days.side_effect = lambda: list(model.loads)
    await later(hass, freezer, hours=4)

    kept = [day(offset).isoformat() for offset in [*range(-8, 1), *range(12, 21)]]
    assert list(hass_storage["syke_hydrology.snow_load.place"]["data"]) == kept
    assert [each.isoformat() for each in entry.runtime_data.data] == kept + [day(offset).isoformat() for offset in range(21, 27)]

    # And over a restart.
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert list(entry.runtime_data.data)[0] == day(-8)

    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert "syke_hydrology.snow_load.place" not in hass_storage


async def test_the_kept_days_are_there_when_the_model_is_down_at_a_restart(hass: HomeAssistant, freezer, hass_ws_client, model) -> None:
    entry = await set_up(hass)
    model.async_days.side_effect = SykeError("down")
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get(SENSOR).state == "unavailable"
    answer = await ask(hass, await hass_ws_client(hass))
    assert [each for each, _ in answer["result"]["days"]] == [day(offset).isoformat() for offset in range(-8, 1)]

    # It is tried again well before the next read is due.
    model.async_days.side_effect = lambda: list(model.loads)
    await later(hass, freezer, minutes=16)
    assert float(hass.states.get(SENSOR).state) == 50.0


async def test_a_place_with_nothing_kept_waits_for_the_model(hass: HomeAssistant, model) -> None:
    model.async_days.side_effect = SykeError("down")
    entry = await set_up(hass)
    assert entry.state is config_entries.ConfigEntryState.SETUP_RETRY


async def test_a_day_is_kept_as_it_was_last_read_and_for_six_winters(hass: HomeAssistant, hass_storage, model) -> None:
    hass_storage["syke_hydrology.snow_load.place"] = {
        "version": 1,
        "minor_version": 1,
        "key": "syke_hydrology.snow_load.place",
        "data": {"2021-06-30": 1.0, "2021-07-01": 2.0, day(-1).isoformat(): 3.0},
    }
    entry = await set_up(hass)
    assert list(entry.runtime_data.data)[:2] == [date(2021, 7, 1), day(-8)]
    assert entry.runtime_data.data[day(-1)] == 49.0


async def test_a_day_without_a_value_is_left_out(hass: HomeAssistant, model) -> None:
    model.loads[day(0)] = None
    entry = await set_up(hass)
    assert day(0) not in entry.runtime_data.data
    assert hass.states.get(SENSOR).state == "unavailable"


# ---- Adding a place ----


async def add(hass: HomeAssistant, nearest: AsyncMock) -> dict:
    with (
        # The service of the stations is another one, so its being down keeps no place from being added.
        patch("custom_components.syke_hydrology.config_flow.SykeClient.async_places", AsyncMock(side_effect=SykeError("down"))),
        patch("custom_components.syke_hydrology.config_flow.SnowModelClient.async_nearest", nearest),
    ):
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"next_step_id": "snow_load"})
        assert result["type"] is FlowResultType.FORM
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {"name": "Mökki", "location": {"latitude": 62.95, "longitude": 27.65}}
        )
        await hass.async_block_till_done()
    return result


async def test_a_place_is_added_at_the_nearest_point_with_a_value(hass: HomeAssistant, model, syke) -> None:
    station = station_entry(hass)
    nearest = AsyncMock(return_value=(62.9, 27.7))
    result = await add(hass, nearest)
    nearest.assert_awaited_once_with(62.95, 27.65)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert (result["title"], result["data"]) == ("Mökki", POINT)
    assert not result["result"].supports_options
    assert float(hass.states.get(SENSOR).state) == 50.0

    again = await add(hass, nearest)
    assert (again["type"], again["reason"]) == (FlowResultType.ABORT, "place_configured")

    # A station is still added beside a place.
    other = Place(9601, Quantity.WATER_LEVEL, "Toinenjärvi", "Kuopio", 62.9, 27.7)
    with patch("custom_components.syke_hydrology.config_flow.SykeClient.async_places", AsyncMock(return_value=[other])):
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"next_step_id": "water_level"})
        chosen = result["data_schema"].schema["station"].config["options"][0]
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"station": chosen})
        await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert len(hass.config_entries.async_entries(DOMAIN)) == 3
    assert station.supports_options


@pytest.mark.parametrize(
    ("nearest", "errors"),
    [
        (AsyncMock(return_value=None), {"location": "no_snow_model"}),
        (AsyncMock(side_effect=SykeError("down")), {"base": "cannot_connect"}),
    ],
)
async def test_a_place_without_the_model_is_asked_again(hass: HomeAssistant, nearest, errors) -> None:
    result = await add(hass, nearest)
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == errors


# ---- The card's command ----


async def test_the_card_gets_this_winter_or_the_earlier_ones_too(hass: HomeAssistant, hass_storage, hass_ws_client, model, syke) -> None:
    hass_storage["syke_hydrology.snow_load.place"] = {
        "version": 1,
        "minor_version": 1,
        "key": "syke_hydrology.snow_load.place",
        "data": {"2026-06-30": 1.0, "2026-07-01": 2.0},
    }
    await set_up(hass)
    await set_up_course(hass, syke)
    client = await hass_ws_client(hass)

    result = (await ask(hass, client))["result"]
    assert result["days"][:2] == [["2026-07-01", 2.0], ["2027-02-02", 42.0]]
    assert result["days"][-1] == ["2027-02-16", 56.0]
    assert (result["readings"], result["highest"]) == (None, None)

    result = (await ask(hass, client, snow_course_entity=COURSE))["result"]
    assert result["readings"] == [["2027-02-01", 40.0]]
    assert result["highest"] == ["1981-03-15", 190.0]

    result = (await ask(hass, client, snow_course_entity=COURSE, earlier_winters=5))["result"]
    assert result["days"][0] == ["2026-06-30", 1.0]
    assert result["readings"] == [["2024-03-01", 80.0], ["2026-02-01", 60.0], ["2027-02-01", 40.0]]


async def test_a_snow_course_that_cant_be_read_leaves_the_load(hass: HomeAssistant, hass_ws_client, model, syke) -> None:
    await set_up(hass)
    await set_up_course(hass, syke)
    client = await hass_ws_client(hass)
    answers = syke.async_rows.side_effect
    syke.async_rows.side_effect = SykeError("down")
    result = (await ask(hass, client, snow_course_entity=COURSE))["result"]
    assert (len(result["days"]), result["readings"], result["highest"]) == (15, None, None)

    # It is tried again, and once read it isn't read any more.
    syke.async_rows.side_effect = answers
    for _ in range(2):
        syke.async_rows.reset_mock()
        assert (await ask(hass, client, snow_course_entity=COURSE))["result"]["highest"] == ["1981-03-15", 190.0]
    syke.async_rows.assert_not_called()


async def test_a_forecast_too_old_to_go_by_isnt_given(hass: HomeAssistant, freezer, hass_ws_client, model) -> None:
    await set_up(hass)
    client = await hass_ws_client(hass)
    model.async_days.side_effect = SykeError("down")
    await later(hass, freezer, hours=23)
    assert (await ask(hass, client))["result"]["days"][-1] == ["2027-02-16", 56.0]
    await later(hass, freezer, hours=4)
    assert (await ask(hass, client))["result"]["days"][-1] == ["2027-02-10", 50.0]


async def test_only_a_snow_load_is_answered_for(hass: HomeAssistant, hass_ws_client, model, syke) -> None:
    place = await set_up(hass)
    await set_up_course(hass, syke)
    client = await hass_ws_client(hass)
    for entity_id in (COURSE, "sensor.not_ours"):
        assert (await ask(hass, client, entity_id))["error"]["code"] == "not_supported"
    # Nor is a snow load a snow course, or something for the hydrology card to draw.
    assert (await ask(hass, client, snow_course_entity=SENSOR))["result"]["readings"] is None
    await client.send_json_auto_id({"type": "syke_hydrology/card", "entity_id": SENSOR})
    assert (await client.receive_json())["error"]["code"] == "not_supported"

    await hass.config_entries.async_unload(place.entry_id)
    assert (await ask(hass, client))["error"]["code"] == "not_loaded"
