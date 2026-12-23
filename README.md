# SYKE hydrology for Home Assistant

Home Assistant integration for the lake and river measurements of the Finnish Environment Institute (Syke). It
follows water level, discharge, water temperature, ice, snow and precipitation, each with its long-term average, and
the snow load at any place. It comes with dashboard cards that draw them.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<img src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/dashboard-light.png#gh-light-mode-only" width="1000" alt="A dashboard of a lake in late March, drawn with the integration's card. The ice card shows the winter's bearing thickness at each measurement against the walking, snowmobile and car limits and a dashed long-term average, with the freeze-up and the average freeze-up and break-up, the layers of the ice, and the title tells that the ice bears a car. The snow course card shows the winter, and the water level and surface water temperature cards the past three months, against a dashed long-term average that continues ahead of today, with the difference from the average under the newest value and three figures to compare it with under the chart">
<img src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/dashboard-dark.png#gh-dark-mode-only" width="1000" alt="A dashboard of a lake in late March, drawn with the integration's card. The ice card shows the winter's bearing thickness at each measurement against the walking, snowmobile and car limits and a dashed long-term average, with the freeze-up and the average freeze-up and break-up, the layers of the ice, and the title tells that the ice bears a car. The snow course card shows the winter, and the water level and surface water temperature cards the past three months, against a dashed long-term average that continues ahead of today, with the difference from the average under the newest value and three figures to compare it with under the chart">

The data in the picture is made up. The cards are the integration's own, see [Hydrology card](#hydrology-card).

## What is it?

A custom component that follows the hydrological measuring stations of the Finnish Environment Institute (Syke)
through its open Hydrologiarajapinta. There are some 1,600 stations around Finland, on lakes, rivers and snow
courses, and no account or key is needed.

You pick what to follow and then the station, from a list with the nearest first. Each measurement becomes a sensor,
and the measurements of one station share a device.

Every measurement also gets a **long-term average** sensor, which tells what the station has measured on this
calendar day over the last thirty full years. With it a chart shows at a glance whether the lake is higher, warmer or more thickly
frozen than usual, and where the average goes from here.

For an ice station the integration works out how much the ice bears, as a thickness and as a class (a person walking,
a snowmobile, a car), with limits you can change.

Sensors get the past year written into their statistics, so charts have a history from the start.

The [hydrology card](#hydrology-card) that comes with the integration draws one measurement against its normal year.
For a station's ice it tells what the ice bears and how old the measurement is, and draws the winter against the
average one.

The integration also follows the **snow load** at any place in Finland, the weight of the snow on the ground as Syke's
snow model works it out, with a forecast of about a week. The [snow load card](#snow-load-card) draws the winter with the
earlier ones under it.

## Installation

### With the Marketplace

1. Open Settings › Marketplace and search for SYKE hydrology
2. Open it and choose Install
3. Restart Home Assistant
4. Add the integration in Settings › Devices & services, and choose a measurement and a station
5. Refresh your browser to make the hydrology card and the snow load card usable and visible in the card picker

### Manual

1. Download the source code from the latest release
2. Copy the `custom_components/syke_hydrology` folder to your Home Assistant installation's `config/custom_components`
   folder
3. Restart Home Assistant
4. Add the integration in Settings › Devices & services, and choose a measurement and a station
5. Refresh your browser to make the hydrology card and the snow load card usable and visible in the card picker

## Settings

Adding takes two steps. First choose what to follow, then the station. The list has every station that measures it,
the nearest to your home first with its distance, and it can be searched by the name of a lake, a river, a village or
a municipality.

Each measurement is added on its own, with **Add entry** on the integration's page. A measurement of a station you
already have is added to that station, so its sensors join the same device. Reading thirty years for the averages
takes a few seconds when a measurement is added.

| Name        | Type | Description                               | Default  |
| ----------- | ---- | ----------------------------------------- | -------- |
| Measurement | enum | What to follow, one of the list below     | required |
| Station     | enum | A station that measures it, nearest first | required |

The measurements to choose from:

| Measurement                 | What Syke publishes                                                       |
| --------------------------- | ------------------------------------------------------------------------- |
| Water level                 | A lake's or a river's level, daily                                        |
| Discharge                   | A river's flow, daily                                                     |
| Surface water temperature   | The temperature near the surface, daily                                   |
| Ice thickness               | The ice measured through a drilled hole, about every ten days in winter   |
| Freeze-up and break-up      | The dates the ice came and went, as an observer saw them                  |
| Snow course                 | The snow's water equivalent along a measured course, a few times a winter |
| Areal snow water equivalent | The snow's water equivalent over a catchment area                         |
| Areal precipitation         | The precipitation over a catchment area, for five days and for a month    |

Ice thickness and the freeze-up and break-up dates are often measured at different stations, so they are added
separately and may end up as two devices on the same lake.

### Snow load

The snow load has no stations. Choose **Snow load** in the first step, and then give the place a name and set it on the
map. Each place is a device of its own, and there can be as many as you like.

| Name     | Type     | Description                               | Default                       |
| -------- | -------- | ----------------------------------------- | ----------------------------- |
| Name     | string   | The device's name, such as Cabin          | required                      |
| Location | location | The place on the map, anywhere in Finland | Home Assistant's own location |

Syke's snow model has a value for each square kilometre of land. The sea has none, nor do small islands, so for a place
there the nearest value is used, at most three kilometres away. The place is kept as the point the value is from.

### Station settings

A station's **Configure** button has its settings. An ice station has the bearing limits, and a station with more
than one measurement has the list of them, where unticking one removes it with its sensors.

| Name                     | Type   | Description                                                     | Default |
| ------------------------ | ------ | --------------------------------------------------------------- | ------- |
| Bears a person walking   | number | The bearing thickness from which the ice bears a walker, in cm  | 10      |
| Bears a snowmobile       | number | The bearing thickness from which the ice bears a snowmobile, cm | 15      |
| Bears a car              | number | The bearing thickness from which the ice bears a car, in cm     | 20      |
| Measurement is old after | number | Days after which the last ice measurement is marked as old      | 14      |
| Measurements             | list   | The measurements followed at the station                        |         |

## Sensors

The sensors are read from Syke once an hour. Syke publishes the daily measurements a day or two late, and the ones
measured by hand when the observer has sent them in.

A sensor is unavailable when its newest measurement is too old to go by, so a season that ended doesn't draw a flat
line through the summer. The limit is 30 days, 60 days for a snow course and 62 days for a month's precipitation.
Each measurement sensor tells the day of its measurement in its `measured` attribute.

The entity ids below are those of a made-up station named Koivujärvi with Home Assistant in English. In another
language the ids follow that language's names.

| Measurement                 | Sensor                      | State                                             | Example                                         |
| --------------------------- | --------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| Water level                 | Water level                 | Metres in the N2000 height system                 | `sensor.koivujarvi_water_level`                 |
| Discharge                   | Discharge                   | m³/s                                              | `sensor.koivujarvi_discharge`                   |
| Surface water temperature   | Surface water temperature   | °C                                                | `sensor.koivujarvi_surface_water_temperature`   |
| Ice thickness               | Ice thickness               | The whole ice, cm                                 | `sensor.koivujarvi_ice_thickness`               |
|                             | Clear ice thickness         | The clear ice in it, cm                           | `sensor.koivujarvi_clear_ice_thickness`         |
|                             | Snow ice thickness          | The snow ice in it, cm                            | `sensor.koivujarvi_snow_ice_thickness`          |
|                             | Snow on ice                 | The snow on the ice, cm                           | `sensor.koivujarvi_snow_on_ice`                 |
|                             | Ice bearing thickness       | The clear ice and half of the snow ice, cm        | `sensor.koivujarvi_ice_bearing_thickness`       |
|                             | Ice bears                   | `does_not_bear`, `walking`, `snowmobile` or `car` | `sensor.koivujarvi_ice_bears`                   |
|                             | Ice measured                | The date of the newest ice measurement            | `sensor.koivujarvi_ice_measured`                |
|                             | Ice measurement old         | On when that date is older than the limit         | `binary_sensor.koivujarvi_ice_measurement_old`  |
| Freeze-up and break-up      | Freeze-up                   | The date the whole view froze over                | `sensor.koivujarvi_freeze_up`                   |
|                             | Permanent ice cover         | The date the ice stayed for the winter            | `sensor.koivujarvi_permanent_ice_cover`         |
|                             | Ice gone from open water    | The date the open water outside was free of ice   | `sensor.koivujarvi_ice_gone_from_open_water`    |
|                             | Break-up                    | The date the whole view was free of ice           | `sensor.koivujarvi_break_up`                    |
| Snow course                 | Snow water equivalent       | mm of water                                       | `sensor.honkavaara_snow_water_equivalent`       |
| Areal snow water equivalent | Areal snow water equivalent | mm of water                                       | `sensor.koivujarvi_areal_snow_water_equivalent` |
| Areal precipitation         | Precipitation, 5 days       | mm over the newest five days                      | `sensor.koivujarvi_precipitation_5_days`        |
|                             | Precipitation, month        | mm over the newest month                          | `sensor.koivujarvi_precipitation_month`         |

A water level is in centimetres above the station's own zero when Syke gives the station no height system. The
`height_system` attribute tells which it is.

An observer doesn't record every ice event at every station, so a date sensor a station never gets a date for stays
unknown and can be disabled.

### The snow load

A place has one sensor, **Snow load** (`sensor.cabin_snow_load`), the weight of the snow on the ground in kilograms per
square metre (kg/m²). That is the same number as the snow's water equivalent in millimetres. Its `forecast` attribute
has the days ahead, each with its `date` and `load`.

It is worked out by a model, not measured, and it tells of the snow on the ground. What is on a roof depends also on the
wind, the roof's shape and warmth, and when it was last cleared.

The model is read every three hours, or 15 minutes after a failed read. The sensor takes the new day's value at midnight
from the forecast already read. When the model can't be read for a day, the sensor becomes unavailable.

### Ice bearing

The **ice bearing thickness** is the clear ice plus half of the snow ice, the rule of thumb the limits are also
given in. It is 0 when the observer found ice too weak to measure. **Ice bears** compares it with the station's
limits.

The limits are rules of thumb, not a guarantee. Ice varies from place to place, one hole says nothing about currents
or cracks, and the measurement may be two weeks old. **Ice measurement old** turns on when it is older than the
station's limit, and the date of the measurement stays available all year.

### Long-term averages

Every measurement sensor has a sensor named after it, such as **Water level, long-term average**
(`sensor.koivujarvi_water_level_long_term_average`). Its state is the average of what the station measured on this
calendar day over the thirty full years before this one, and its `years` attribute tells which years they are. A day
gets an average when at least five of the years have a measurement for it, and a sensor with no such day is left out.

- The averages are read when a measurement is added and again when the year changes.
- Ice and snow courses are measured every ten days or so, so their average for a day is taken from the measurements
  within five days of it.
- The ice averages count open water as zero. Ice is measured only once it bears the observer, so without this the
  average of an early winter day would be that of the years that had ice. A winter counts as open water until ten days
  before its first measurement and from thirty days after its last. The ice averages therefore have a value all year.
- A snow course's average has a value only on the calendar days it has been measured in enough years, which is the
  snow season.
- Each freeze-up and break-up date gets an average date, such as **Freeze-up, long-term average**, in the season
  going on.

### The history

When a measurement is added, the past year is written into its sensors' statistics, the average sensors included, each
measurement at its own date. Every later measurement is written at its own date as well, whenever Syke publishes it.
Charts that read statistics, such as Home Assistant's own statistics graph card, therefore work from the first day.

## Hydrology card

<p>
<img src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/hydrology-measurement-light.png#gh-light-mode-only" width="400" alt="A lake's water level card. The newest value, 81.74 m, 8 cm below the average, and a chart of the past three months against a dashed long-term average that continues two months ahead, with today marked. Under it the average, the past week's change and the value a year ago">
<img src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/hydrology-measurement-dark.png#gh-dark-mode-only" width="400" alt="A lake's water level card. The newest value, 81.74 m, 8 cm below the average, and a chart of the past three months against a dashed long-term average that continues two months ahead, with today marked. Under it the average, the past week's change and the value a year ago">
<img src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/hydrology-ice-light.png#gh-light-mode-only" width="400" alt="A lake's ice card in March. 39 cm of bearing ice, which bears a car, measured four days ago. The winter's measurements against the walking, snowmobile and car limits and a dashed average. Under it the layers of the ice, the freeze-up six days later than on average and the average break-up 38 days away">
<img src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/hydrology-ice-dark.png#gh-dark-mode-only" width="400" alt="A lake's ice card in March. 39 cm of bearing ice, which bears a car, measured four days ago. The winter's measurements against the walking, snowmobile and car limits and a dashed average. Under it the layers of the ice, the freeze-up six days later than on average and the average break-up 38 days away">
</p>

The integration comes with a dashboard card for one of a station's sensors. A measurement is drawn against its normal
year, the station's long-term average, over the past months and the coming ones. Any of a station's ice sensors draws
the ice instead, with what it bears, how thick it is, how old the measurement is, and the winter so far against the
average one.

The card asks the integration for the measurements and the averages, so it doesn't depend on what the recorder has
kept. A station with several measurements gets a card for each, which can sit in different sections.

The integration serves the card itself and adds it to the dashboards' resources when it starts, so the card is always
the integration's own version. With the resources set in YAML (`resource_mode: yaml`), it can't add or update itself,
and the log says which line to add, change or remove.

### Card options

The card has a visual editor. Add **SYKE hydrology** from the card picker and choose a sensor. Every option but `height`
is in the editor, which shows those that the chosen sensor has a use for.

| Name          | Type    | Description                                                                                                                                                              | Default                                       |
| ------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| `type`        | string  | `custom:syke-hydrology-card`                                                                                                                                             | required                                      |
| `layout`      | string  | `full` is the whole card. `line` is the reading on one row, and a tap on it opens the whole card                                                                         | `full`                                        |
| `title`       | string  | The card's title. A space hides it. With a title of your own, what the ice bears is told under it                                                                        | The measurement's name, or what the ice bears |
| `icon_mode`   | string  | `auto` is the sensor's icon, or on the ice the one of what it bears. `custom` is `icon`, and no icon without one                                                         | `custom` with an `icon`, otherwise `auto`     |
| `icon`        | string  | An icon of your own, with `icon_mode: custom`                                                                                                                            |                                               |
| `icon_color`  | boolean | Whether the ice's icon takes the colour of what the ice bears                                                                                                            | `true`                                        |
| `entity`      | string  | A measurement sensor, or its long-term average, for the measurement. Any of a station's ice sensors, its ice bearing, freeze-up and break-up dates included, for the ice | required                                      |
| `chart`       | string  | How a daily measurement is drawn. `average` against its long-term average, `difference` as its difference from the average. Not used for the ice or a snow course        | `average`                                     |
| `days_back`   | number  | How many days back a measurement's chart reaches, from 7 to 365. Not used for the ice                                                                                    | `90`, or the winter for a snow course         |
| `days_ahead`  | number  | How many days ahead the average is drawn, from 0 to 365. Not used for the ice or with `chart: difference`                                                                | `60`, or the winter for a snow course         |
| `chart_rows`  | number  | The height of the chart in a sections view's rows, from 1 to 8. The ice's chart is never lower than 2                                                                    | `3`                                           |
| `show_tiles`  | boolean | The figures under a measurement's chart                                                                                                                                  | `true`                                        |
| `show_layers` | boolean | The snow, the snow ice and the clear ice of the newest ice measurement                                                                                                   | `true`                                        |
| `show_season` | boolean | The freeze-up and the break-up, under the ice's chart and as lines on it                                                                                                 | `true`                                        |
| `height`      | number  | The card's height in pixels, for a dashboard fitted by the pixel. Never less than the parts need, and rounded up to whole rows in a sections view                        |                                               |

A tap on the reading, or on a date of the ice, opens its sensor.

### A measurement

The newest value is at the top, with its difference from the day's average under it. The chart shows the measurement for
90 days back, a dot on the newest, and the average for 90 days back and 60 ahead, the days ahead shaded. `days_back` and
`days_ahead` change these, up to a year each way, as the integration keeps a year of measurements. Under it are the
day's average, the change in seven days and the value a year ago. One that wasn't measured is a dash. A water level in
metres differs from its average by centimetres, so the difference is in centimetres.

A gap of up to a month in the average, such as between the days a snow course is measured on, is drawn across. A longer
one stays a gap, such as a surface temperature's under the ice.

A snow course is measured only a few times a winter, so its chart covers the winter instead. From the spring to the
autumn it is the past winter, with today near the right edge. Through the autumn the chart reaches further ahead, until
the coming winter's average shows beside the past winter's measurements, and by February only the new winter is left.
With `days_back` or `days_ahead` set, the chart covers those days all year round, and the one left out is 90 or 60. Out
of season the card has no reading, but tells when the last one was measured. Under the chart are the day's average, the
measurement before the newest, and the average year's peak with its day. A sum of precipitation has these figures too.

With `chart: difference` the chart shows the difference from the average on each of the days back instead:

<p>
<img src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/hydrology-difference-light.png#gh-light-mode-only" width="440" alt="The water level's difference from its average on each of the past 90 days, as bars below zero, between 5 and 10 cm below">
<img src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/hydrology-difference-dark.png#gh-dark-mode-only" width="440" alt="The water level's difference from its average on each of the past 90 days, as bars below zero, between 5 and 10 cm below">
</p>

### The ice

The title tells what the ice bears, with the bearing thickness beside it and the measurement's day and age under it. The
chart runs from November to the middle of May. Each measurement's bearing thickness is a dot in the colour of what it
bears, against the station's walking, snowmobile and car limits and the average bearing thickness. The freeze-up and the
break-up are solid lines, their averages dashed. Under the chart are the measurement's layers, the snow, the snow ice and
the clear ice, and then the freeze-up and the break-up against their averages, or the average day of the one still to
come.

Before the winter's first measurement, the chart shows last winter's measurements as a faint dotted line to compare
with, and the card says there is no ice and when it was last measured. A measurement older than the station's limit is
told in the past tense and in a warning colour, with a note that the ice may have weakened since. When new data can't be
read twice in a row, the card says so instead of showing the ice as it was. Other measurements stay drawn.

A station that only records the freeze-up and break-up dates gets the dates and their averages.

### Pointing at a chart

Pointing at a chart, or tapping it, puts a line on the day and shows its values beside it. For a measurement they are
the measurement, the average and their difference. The ice chart shows the nearest measurement within five days, what it
bore and the average. The arrow keys move the day, on the ice chart from one measurement to the next, and Escape closes
it.

### Sizes

The card's height follows from its options and its sensor, never from its width or the day's data, and is whole rows of
a sections view. Only `height` outside a sections view is exact to the pixel. With the default options every card is 6
rows, so a measurement and the ice end level beside each other. Without its figures, or its layers and dates, a card is
5 rows. The chart takes 3 rows of these, or as many as `chart_rows` says. In a sections view the card is one section
wide, and never wider.

With `layout: line` the card is one row, from 6 columns up. It has the reading and its difference from the average, or
what the ice bears and how old the measurement is. A tap on it opens the whole card over it.

<p>
<img src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/hydrology-lines-light.png#gh-light-mode-only" width="500" alt="Three cards of one row each. The ice bears a car, 39 cm measured four days ago. The water level is 81.74 m, 8 cm below the average. The surface water temperature is 0.3 °C, at the average">
<img src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/hydrology-lines-dark.png#gh-dark-mode-only" width="500" alt="Three cards of one row each. The ice bears a car, 39 cm measured four days ago. The water level is 81.74 m, 8 cm below the average. The surface water temperature is 0.3 °C, at the average">
</p>

### Colours

The colours come from the theme. These can be changed with variables in a theme:

| Variable                                                               | What it colours                                       |
| ---------------------------------------------------------------------- | ----------------------------------------------------- |
| `--syke-measured-color`                                                | The measurements, and the days above the average      |
| `--syke-average-color`                                                 | The average, and the days below it                    |
| `--syke-freeze-color`, `--syke-thaw-color`                             | The freeze-up and the break-up                        |
| `--syke-does-not-bear-color`, `--syke-walking-color`                   | Ice that doesn't bear, and ice that bears a person    |
| `--syke-snowmobile-color`, `--syke-car-color`                          | Ice that bears a snowmobile, and ice that bears a car |
| `--syke-old-color`                                                     | An old ice measurement                                |
| `--syke-snow-color`, `--syke-snow-ice-color`, `--syke-clear-ice-color` | The layers of the ice                                 |

## Snow load card

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/snow-load-winters-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/snow-load-winters-light.png"
      width="400"
      alt="The snow load at a cabin in March, 131 kg/m² and at most 148 kg/m² in the forecast. The winter's days are a line that follows the dots measured on a snow course nearby, and under it the five earlier winters each have a lane of their own with the highest value on it"
    />
  </picture>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/snow-load-this-winter-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/snow-load-this-winter-light.png"
      width="400"
      alt="The same card without the snow course and the earlier winters, a lower card with only this winter's chart"
    />
  </picture>
</p>

The integration's other dashboard card shows the snow load at one place. This winter's days are a line on a chart from
November to the middle of May, with the forecast dashed after today, and the five winters before it are under it on the
same time axis, each with the highest value on it. Pointing at a chart, or moving along it with the arrow keys, shows a
day and its load. The forecast is also told under the title, by its highest day when the load is about to grow, otherwise
by its last.

Syke's model tells only about a week of past days, so the integration keeps the days it has read, for this winter and the
five before it. The line therefore starts about a week before the place was added.

Until a winter has snow, the last winter's line is dotted on the chart in its place, when the earlier winters are shown.
When the model can't be read for a day, the card says so and draws the days it has.

### A snow course beside it

With `snow_course_entity`, the card also shows what has been measured on a snow course nearby, as dots on the same
charts, and the newest measurement at the bottom of the card. It is the **Snow water equivalent** sensor of a snow course
you have added to the integration. The course's earlier winters are there from the first day, so a lane has something to
show even when the model's days from that winter haven't been kept. When the winter comes to the most ever measured on
the course, a dashed line marks it.

### Snow load card options

The card has a visual editor with every option. Add **SYKE snow load** from the card picker and choose a place's snow
load sensor.

| Name                   | Type    | Description                                                                                    | Default                         |
| ---------------------- | ------- | ---------------------------------------------------------------------------------------------- | ------------------------------- |
| `type`                 | string  | `custom:syke-snow-load-card`                                                                   | required                        |
| `layout`               | string  | `full` is the whole card. `line` is the load on one row, and a tap on it opens the whole card  | `full`                          |
| `title`                | string  | The title, or a space for none                                                                 | Snow load                       |
| `icon`                 | string  | The icon, or an empty one (`icon: ""`) for none                                                | `mdi:snowflake-alert`           |
| `entity`               | string  | A place's snow load sensor                                                                     | required                        |
| `name`                 | string  | The place's name under the title                                                               | The name of the sensor's device |
| `snow_course_entity`   | string  | A snow course's sensor ([A snow course beside it](#a-snow-course-beside-it))                   |                                 |
| `show_earlier_winters` | boolean | The five winters before this one, and the last winter's dotted line until this winter has snow | `true`                          |

The card is a section wide at least, and a wider one has a longer chart. It is always 7 rows of a sections view tall, or 5
without the earlier winters.

With `layout: line` the card is one row, from 6 columns up. It has the load and its forecast, over a meter from 0 to 250
kg/m². The meter is filled up to the load, with the change to come in another colour. With a snow course, a mark shows its
newest measurement, for two months, and another the most ever measured on it. Pointing at the row with a mouse shows what
each of them is. Where the forecast's text doesn't fit, it is shortened and then left out.

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/snow-load-line-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/syke_hydrology/main/docs/images/snow-load-line-light.png"
      width="430"
      alt="The snow load on one row, 131 kg/m² and at most 148 kg/m² in the forecast. Under them a meter filled about halfway, with the coming snow in another colour, a mark at the snow course's newest measurement and another at the most ever measured on it"
    />
  </picture>
</p>

## Examples

The dashboard in the picture is a sections view of two sections, with a card for each sensor:

```yaml
type: sections
max_columns: 2
sections:
  - type: grid
    cards:
      - type: custom:syke-hydrology-card
        entity: sensor.koivujarvi_ice_bears
      - type: custom:syke-hydrology-card
        entity: sensor.honkavaara_snow_water_equivalent
  - type: grid
    cards:
      - type: custom:syke-hydrology-card
        entity: sensor.koivujarvi_water_level
      - type: custom:syke-hydrology-card
        entity: sensor.koivujarvi_surface_water_temperature
```

The water level's difference from its average, on a lower card of four rows:

```yaml
type: custom:syke-hydrology-card
entity: sensor.koivujarvi_water_level
chart: difference
chart_rows: 2
show_tiles: false
```

The past two weeks of the surface temperature and the average of the next one, on a card of four rows with its figures:

```yaml
type: custom:syke-hydrology-card
entity: sensor.koivujarvi_surface_water_temperature
days_back: 14
days_ahead: 7
chart_rows: 1
```

What the ice bears on one row, which opens the whole card:

```yaml
type: custom:syke-hydrology-card
layout: line
entity: sensor.koivujarvi_ice_bears
```

The snow load at a cabin with the measurements of a snow course nearby, and the same place on one row:

```yaml
type: custom:syke-snow-load-card
entity: sensor.cabin_snow_load
snow_course_entity: sensor.honkavaara_snow_water_equivalent
```

```yaml
type: custom:syke-snow-load-card
layout: line
entity: sensor.cabin_snow_load
```

An automation that tells when the ice first bears a walker:

```yaml
triggers:
  - trigger: state
    entity_id: sensor.koivujarvi_ice_bears
    from: does_not_bear
    to: walking
actions:
  - action: notify.notify
    data:
      message: >-
        The ice at Koivujärvi bears a person walking,
        {{ states('sensor.koivujarvi_ice_bearing_thickness') }} cm of bearing ice.
```

## Upgrading from 1.x

The sensors, their history and the integration's settings carry over. Only the card changed. A card with an option that
is gone shows an error that names it until it is removed.

- **`height_mode`, `max_height` and `row_step`** are gone. The card's height follows from its options, as
  [Sizes](#sizes) says. Rows set for the card in the layout tab no longer change it. For a taller or a lower chart, set
  `chart_rows`. `height` in pixels still works.
- **The small forms a card took when it was held low** are gone with them. For a card of one row, set `layout: line`.
- **The card is at most one section wide** in a sections view, and narrower than a section only with `layout: line`.
- **A snow course's chart covers the winter,** in place of the past three months. `chart: difference` no longer changes
  it.

## Data

The measurements come from Syke's open
[Hydrologiarajapinta](https://rajapinnat.ymparisto.fi/api/Hydrologiarajapinta/1.1/), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The source is the Finnish Environment Institute (Syke),
and every sensor carries the attribution.

The snow load comes from Syke's open map services, under the same licence. They are asked for the value of one point, so
the place's coordinates are sent to Syke. Syke has a map of the snow load on
[vesi.fi](https://www.vesi.fi/lumitilanne/).

This is an unofficial integration. It isn't made, endorsed or supported by Syke, and is not affiliated with it. The
icon is Syke's logo, which belongs to Syke and is used only to show where the data comes from.

## Translating

The texts are in English and Finnish. A translation into another language is welcome as a pull request. Copy
`custom_components/syke_hydrology/translations/en.json` under the language's code and translate the values.

The cards' texts are in `frontend/src/localize/languages/`, in the same way. The cards find a new file by themselves and
use it when Home Assistant is set to that language. A text left out falls back to English. A file may
name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the language alone (`pt.json`),
and then to English.

## Development

Requires Python 3.14.

```
python3.14 -m venv .venv
.venv/bin/pip install -r requirements_test.txt
.venv/bin/pytest
.venv/bin/ruff check .
```

The cards are in `frontend/` and require Node 22.13 or newer:

```
cd frontend
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `syke-hydrology-card.js` and
`syke-snow-load-card.js` in `custom_components/syke_hydrology/www/`, which are the files the integration serves and are
committed to the repository. The cards carry the integration's version from `manifest.json`. To have git refuse a commit
whose built cards don't match `frontend/`, run `git config core.hooksPath .githooks` once.

| Path                            | What it contains                                                     |
| ------------------------------- | -------------------------------------------------------------------- |
| `__init__.py`                   | Setup, and reading the averages again when the year changes          |
| `config_flow.py`                | Choosing a measurement and a station, and a station's settings       |
| `const.py`                      | The option names and their defaults                                  |
| `api.py`                        | Reading the stations and their rows from Syke's OData service        |
| `coordinator.py`                | Fetching a station's measurements, every hour                        |
| `measurements.py`               | Turning Syke's rows into what the sensors show, the ice bearing too  |
| `averages.py`                   | The long-term averages by calendar day, and the average dates        |
| `long_term.py`                  | Reading thirty years for the averages and keeping them over restarts |
| `history.py`                    | Writing the measurements into long-term statistics                   |
| `snow_model.py`                 | Reading the snow load of a point from Syke's map service             |
| `snow_load.py`                  | A place's snow load, the days kept of it, and its sensor             |
| `entity.py`                     | The station's device                                                 |
| `sensor.py`, `binary_sensor.py` | The sensors                                                          |
| `card.py`                       | Serving the cards and keeping their dashboard resources              |
| `websocket.py`                  | The commands the cards ask their data with                           |
| `translations/<language>.json`  | Home Assistant UI texts                                              |
| `frontend/src/`                 | The cards: their layouts, charts, data, editors and texts            |

The README's screenshots come from made-up data, written by `docs/screenshots.py` into `docs/screenshots.json`.

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE). The data is Syke's, see [Data](#data).

[releases-shield]: https://img.shields.io/github/release/jesmak/syke_hydrology.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/syke_hydrology?style=for-the-badge
[releases]: https://github.com/jesmak/syke_hydrology/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/syke_hydrology/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Default-green.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=syke_hydrology&category=integration
[license-shield]: https://img.shields.io/github/license/jesmak/syke_hydrology.svg?style=for-the-badge
