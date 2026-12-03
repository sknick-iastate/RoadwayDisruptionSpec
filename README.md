# Roadway Disruptions Data Specifications: browsable reference

A clickable, GitHub-browsable reference for the **Roadway Disruptions Event and Observation data specifications v1.0**, in the style of the [WZDx specification](https://github.com/usdot-jpo-ode/wzdx). It covers every event type, object, field and list of allowed values.

The specifications themselves are published by USDOT ITS JPO at [usdot-jpo-ode/road-disruptions-data-spec](https://github.com/usdot-jpo-ode/road-disruptions-data-spec). This repository does not change them: the schemas in [schemas/1.0](schemas/1.0) are unmodified copies, and every reference page is generated from them.

## Start here

**[➜ Open the specification reference](spec-content/README.md)**

| I want to… | Go to |
| --- | --- |
| See how an Event feed is built | [Event Specification](spec-content/events/README.md) |
| See what an Incident / Planned Special Event / Road Weather / Detour needs | [Event types](spec-content/events/README.md#event-types) and the [requirements matrix](spec-content/events/README.md#requirements-by-event-type) |
| Look up the allowed values for a field | [Event enumerated types](spec-content/events/README.md#enumerated-types) · [Observation enumerated types](spec-content/observations/README.md#enumerated-types) |
| See how an Observation feed is built | [Observation Specification](spec-content/observations/README.md) |
| Find every road weather `observationType` and its value type | [RoadWeatherObservation › Observation types](spec-content/observations/objects/RoadWeatherObservation.md#observation-types) |
| Copy a working example | [examples/event-feed.geojson](examples/event-feed.geojson) · [examples/observation-feed.geojson](examples/observation-feed.geojson) |
| Know where the User Guide and the schema disagree | [Schema and User Guide differences](spec-content/notes/schema-vs-user-guide.md) |
| See how this relates to SAE J2945/3, J2945/4 and J2735 | [SAE V2X alignment](spec-content/notes/sae-v2x-alignment.md) |

Each reference page has a properties table (name, type, description, required or optional), links to the type of every field, a **Used by** list that links back to the parents, a link to the exact line in the schema, and an example where one exists.

## Repository layout

```
schemas/1.0/                 v1.0 JSON schemas, unmodified copies from the upstream repo
examples/                    One complete, valid Event feed and one Observation feed
spec-content/
  README.md                  Spec home: both specs side by side
  events/
    README.md                Event overview, structure diagram, requirements matrix
    event-types/             IncidentEvent, PlannedSpecialEvent, RoadWeatherEvent, DetourRoadEvent
    objects/                 EventFeed, EventFeature, EventCoreDetails, Lane, Restriction, geometry, ...
    enumerated-types/        EventType, Direction, VehicleLaneImpact, LaneStatus, ...
  observations/
    README.md                Observation overview, structure diagram, source branches
    objects/                 ObservationFeed, Feature, RoadWeatherStation, AVLVehicle, ...
    enumerated-types/        ObservationSource, StationType, AVLObservationType, road weather value lists, ...
  notes/
    schema-vs-user-guide.md  Where the User Guide and the schemas differ
    sae-v2x-alignment.md     How the specs relate to SAE J2945/3, J2945/4, J2735
tools/
  generate-docs.js           Builds spec-content/events and spec-content/observations from the schemas
  supplemental.json          Plain-language descriptions the schemas lack (shown with † in the docs)
  validate.js                Validates feeds against the schemas
```

## Validate a feed

Requires [Node.js](https://nodejs.org) 18 or later.

```sh
npm install
npm run validate                                  # checks everything in examples/
node tools/validate.js path/to/my-feed.geojson    # checks your own files
```

The validator detects the feed type from its header (`feed_info` = Event, `feedInfo` = Observation), loads the schemas from `schemas/1.0` with no network access, and prints the JSON path of every error:

```
FAIL  my-feed.geojson  (event feed)
      /features/0/properties must have required property 'end_date'  {"missingProperty":"end_date"}
```

## Updating the docs when the schema changes

1. Copy the new schema files into `schemas/1.0` (or a new version folder).
2. Run `npm run docs` to regenerate `spec-content/events` and `spec-content/observations`.
3. Run `npm run validate` and update the examples if the schema now rejects them.
4. Review [the differences page](spec-content/notes/schema-vs-user-guide.md), which is written by hand.

Do not edit generated pages by hand; edit the schema or `tools/supplemental.json` and regenerate. The GitHub Action in `.github/workflows/check.yml` validates the examples and fails if the generated pages are out of date.

## Status

The User Guide is a **draft** distributed to working groups for review, and the schemas are on the upstream `develop` branch. Expect both to change. Descriptions marked † are not part of the specification.
