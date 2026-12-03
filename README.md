# Roadway Disruptions Data Specifications: browsable reference

A clickable, GitHub-browsable reference for the **Roadway Disruptions Event and Observation data specifications**, in the style of the [WZDx specification](https://github.com/usdot-jpo-ode/wzdx). It covers every event type, object, field and list of allowed values.

The specifications themselves are published by USDOT ITS JPO at [usdot-jpo-ode/road-disruptions-data-spec](https://github.com/usdot-jpo-ode/road-disruptions-data-spec). This repository does not change them: the schemas in [schemas/](schemas) are unmodified copies, and every reference page is generated from them.

**Current version: 1.1** (draft, from the upstream [`dev/v1.1`](https://github.com/usdot-jpo-ode/road-disruptions-data-spec/tree/dev/v1.1) branch). The v1.0 reference is kept at the [`docs-v1.0` tag](https://github.com/sknick-iastate/RoadwayDisruptionSpec/tree/docs-v1.0).

## Start here

**[➜ Open the specification reference](spec-content/README.md)**

| I want to… | Go to |
| --- | --- |
| See how an Event feed is built | [Event Specification](spec-content/events/README.md) |
| See what an Incident / Planned Special Event / Road Weather / Detour has and requires | [Event types](spec-content/events/README.md#event-types) and the [requirements matrix](spec-content/events/README.md#requirements-by-event-type) |
| Look up the allowed values for a field | [Event enumerated types](spec-content/events/README.md#enumerated-types) · [Observation enumerated types](spec-content/observations/README.md#enumerated-types) |
| See how an Observation feed is built | [Observation Specification](spec-content/observations/README.md) |
| Find every road weather `observationType` and its allowed values | [RoadWeatherObservation › Observation types](spec-content/observations/objects/RoadWeatherObservation.md#observation-types) |
| Copy a working example | [examples/v1.1](examples/v1.1) · [examples/v1.0](examples/v1.0) |
| Know what is broken in v1.1, or where the User Guide and the schema disagree | [Schema notes](spec-content/notes/schema-vs-user-guide.md) |
| Update a v1.0 feed to v1.1 | [Changes from v1.0 to v1.1](spec-content/notes/changes-v1.0-to-v1.1.md) |
| See how this relates to SAE J2945/3, J2945/4 and J2735 | [SAE V2X alignment](spec-content/notes/sae-v2x-alignment.md) |

Each reference page has:

- a properties table (name, type, description, required or optional), with every type linked to its own page
- a **Used by** list that links back to the parents
- a link to the exact line in the schema
- an example, where one exists
- ⚠️ flags where the schema cannot enforce what its description says

## Repository layout

```
schemas/
  1.1/                       v1.1 JSON schemas, unmodified copies from upstream dev/v1.1
  1.0/                       v1.0 JSON schemas, unmodified copies from upstream develop
examples/
  v1.1/                      One valid Event feed and one Observation feed for v1.1
  v1.0/                      The same for v1.0
spec-content/
  README.md                  Spec home: both specs side by side
  events/                    Event overview, requirements matrix, event-types/, objects/, enumerated-types/
  observations/              Observation overview, sources, objects/, enumerated-types/
  shared/                    Feed header, geometry and camera definitions used by both
  notes/
    schema-vs-user-guide.md  v1.1 bugs and User Guide differences
    changes-v1.0-to-v1.1.md  What changed, and how to convert a v1.0 feed
    sae-v2x-alignment.md     How the specs relate to SAE J2945/3, J2945/4, J2735
tools/
  generate-docs.js           Builds spec-content/events, observations and shared from schemas/1.1
  supplemental.json          Plain-language descriptions the schemas lack (shown with † in the docs)
  validate.js                Validates v1.0 or v1.1 feeds against the schemas
```

## Validate a feed

Requires [Node.js](https://nodejs.org) 18 or later.

```sh
npm install
npm run validate                                  # checks everything in examples/
node tools/validate.js path/to/my-feed.geojson    # checks your own files (v1.0 or v1.1)
```

The validator detects the version and feed type from the file, loads the schemas from `schemas/` with no network access, and prints the JSON path of every error:

```
FAIL  my-feed.geojson  (v1.1 event feed)
      /features/0/properties must have required property 'incident_type'  {"missingProperty":"incident_type"}
```

Because `properties` must match exactly one event type (or observation source), one mistake is reported once per type it was compared against. Look for the line about the type you meant.

## Updating the docs when the schema changes

1. Copy the new schema files into `schemas/<version>` and point `VERSION` in `tools/generate-docs.js` at it.
2. Run `npm run docs` to regenerate `spec-content/events`, `observations` and `shared`.
3. Run `npm run validate` and update the examples if the schema now rejects them.
4. Review the notes pages, which are written by hand.

Do not edit generated pages by hand; edit the schema or `tools/supplemental.json` and regenerate. The GitHub Action in `.github/workflows/check.yml` validates the examples and fails if the generated pages are out of date.

## Status

The User Guide is a **draft** distributed to working groups for review, and v1.1 is on an upstream development branch. Expect both to change. Descriptions marked † are not part of the specification.
