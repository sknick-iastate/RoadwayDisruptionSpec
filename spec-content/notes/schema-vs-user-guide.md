# Schema and User Guide differences

[Spec home](../README.md) › Notes

This page compares the **User Guide (DRAFT Final, 2026-10-07)** with the **v1.0 JSON schemas** on the `develop` branch of [usdot-jpo-ode/road-disruptions-data-spec](https://github.com/usdot-jpo-ode/road-disruptions-data-spec) (copied into [schemas/1.0](../../schemas/1.0)). The User Guide says the schema is authoritative when they differ, so the reference pages in this repository follow the schema. The items below are where a reader of the guide would otherwise expect something the schema does not do.

Status: checked against the schema files as downloaded on 2026-12-03.

## Event Specification

### Event-specific attributes

The guide's Figure 7 and Table 4 describe a separate object for each event type, with its own fields:

| Guide `eventType` | Guide object | Guide's "core required fields" |
| --- | --- | --- |
| `road-weather` | `roadWeather` | roadWeatherType, roadwayName, roadwayDirectionality, detourActive |
| `incident` | `incident` | incidentType, roadwayName, roadwayDirectionality, emergencyResponseOnScene, detourActive, travelerRestrictions |
| `planned-special-event` | `plannedSpecialEvent` | plannedSpecialEventType |
| `detour` | `detour` | incidentType, roadwayName, roadwayDirectionality |

Figure 7 adds more (for example Lanes Affected, Traveler Advisory, Mobile Work Zone, NWS Warning Link, Presence of Detour Signs).

**None of these objects or fields exist in the v1.0 schema.** In the schema every event type is the same [EventDetails](../events/objects/EventDetails.md) object (dates, verification flags, lanes, restrictions) with an [EventCoreDetails](../events/objects/EventCoreDetails.md) inside it. The event types differ only in which fields are required; see the [requirements matrix](../events/README.md#requirements-by-event-type). The nearest schema equivalents are:

| Guide field | Nearest schema field |
| --- | --- |
| roadwayName | `core_details.road_names` |
| roadwayDirectionality | `core_details.direction` |
| Lanes Affected / Lane Status / Type | `lanes[]` ([Lane](../events/objects/Lane.md)), `vehicle_lane_impact` |
| Traveler Restrictions | `restrictions[]` ([Restriction](../events/objects/Restriction.md)) |
| Associated ID | `core_details.related_events[]` ([RelatedEvent](../events/objects/RelatedEvent.md)) |
| incidentType | [IncidentEventType](../events/enumerated-types/IncidentEventType.md) is defined, but **no field uses it** |
| roadWeatherType, plannedSpecialEventType, detourActive, emergencyResponseOnScene, NWS Warning Link, Mobile Work Zone Present | No equivalent |

### Field names and values

| Guide says | Schema has |
| --- | --- |
| `properties.eventType` (Chapter 5, Table 2) | `properties.core_details.event_type` |
| eventType values `road-weather`, `incident`, `planned-special-event`, `detour` (Table 4) | [EventType](../events/enumerated-types/EventType.md) values `Road Weather`, `Incident`, `Planned Special Event`, `Detour` |
| `properties.id` (Chapter 5) | `id` on the Feature itself, beside `type`, not inside `properties` |
| `properties.timestamps` (Chapter 5, Table 1) | `start_date`, `end_date`, `core_details.creation_date`, `core_details.update_date` |
| `properties.location` with start/end verification (Chapter 5, 6) | `location_method`, `is_start_position_verified`, `is_end_position_verified` directly in `properties` |
| Feed-level `properties.feed` (Table 2) | `feed_info` at the top of the FeatureCollection |

### Status

Chapter 3 and Figure 6 say each event has a status of open, confirmed, updated or ended. The schema defines [IncidentEventStatus](../events/enumerated-types/IncidentEventStatus.md) with those values, but **no field uses it**, so a feed cannot carry a status.

### Required timestamps

Chapter 9 says Road Weather, Incident and Planned Special Event conditionally require an *updated* timestamp. In the schema `core_details.update_date` is optional for every event type. All four types require `start_date` and `end_date`, including Incidents whose end is not yet known.

### Location methods and geometry

- The guide (Chapter 3, Chapter 6, Appendix C) lists point, start-end, polyline, polygon, point-radius and bounding box. [LocationMethod](../events/enumerated-types/LocationMethod.md) allows only `Point`, `LineString`, `Polygon`, `MultiLineString`. Point-radius and start-end have no representation.
- Chapter 5 lists Bounding Box as a geometry. In the schema the Feature `geometry` must be Point, LineString, Polygon or MultiLineString; a [BoundingBox](../events/objects/BoundingBox.md) can only be added as the optional `bbox` member beside it.
- Chapter 6 says Event geometry may be Point, LineString or Polygon; the schema also allows MultiLineString.
- Detour does not require `location_method`; Planned Special Event and Detour do not require the position verification flags.

### Other

- [Camera](../events/objects/Camera.md) is defined but no field uses it.
- [TypeOfWork](../events/enumerated-types/TypeOfWork.md) and `types_of_work` are free text, and several descriptions still talk about work zones: `is_start_position_verified`, `is_end_position_verified` and `organization_name` say "work zone", and `is_start_date_verified` / `is_end_date_verified` say "work has been confirmed". These appear to be carried over from WZDx.
- [UnitOfMeasurement](../events/enumerated-types/UnitOfMeasurement.md) has no speed unit, so a `reduced-speed` [Restriction](../events/objects/Restriction.md) cannot carry a speed value in mph or km/h.
- Appendix C marks Version and License optional; [FeedInfo](../events/objects/FeedInfo.md) requires both.
- Event `id` and `data_source_id` are plain strings; the schema does not check that they are UUIDs. The Observation schema does check (`format: uuid`).

## Observation Specification

- **Chapter 9 example.** It uses a `date-time` key where the schema requires `timestamp` (both on the Feature properties and on each observation). Because observations do not allow extra properties, the example would fail validation. The example is also missing the closing `]` of the `observations` array. A corrected, validated version is in [examples/observation-feed.geojson](../../examples/observation-feed.geojson).
- **Object name.** Chapter 5 and Table 5 say `CAN busVehicle`; the schema property is `CANbusVehicle`.
- **Feature id.** Appendix F says the `id` identifies the *observation file* and a new UUID is generated with each file, but in the schema `id` is on each Feature's properties, so each observation record has one.
- **Location Method.** Appendix F lists Location Method as mandatory; the Observation schema has no such field. Every observation is a Point.
- **Feed header.** The Observation `feedInfo` has no `version` or `license`, which the Event feed requires. The two specs also use different naming: Event uses snake_case (`feed_info`, `update_date-time`), Observation uses camelCase (`feedInfo`, `dataSources`, `timestamp`).
- **Elevation units.** The Observation schema describes the third coordinate as elevation in feet. GeoJSON (RFC 7946) defines the third coordinate as height in meters, so general GeoJSON tools may misread it.
- **Units.** `observationUnit` is free text, so the same quantity can arrive as `degF`, `F` or `°F`.
- The PDF's Appendix E references `VehicleCanbusFeature` but defines `VehicleCANbusFeature`. The GitHub schema uses `VehicleCANbusFeature` in both places.

## Schema housekeeping

These do not affect the validator in this repository, which loads the files locally, but they will affect tools that fetch schemas by URL:

- Every `$id` and remote `$ref` has the form `https://raw.githubusercontent.com/.../blob/develop/...`. Raw GitHub URLs have no `/blob/` segment, so these URLs do not resolve.
- [EventFeed.json](../../schemas/1.0/EventFeed.json) refers to `LocationSchemas.json`, but the file is named `LocationsSchema.json` (its `$id` does say `LocationSchemas.json`).
- [Observations.json](../../schemas/1.0/Observations.json) has an `$id` that is a copy of the Locations schema URL with a leading space.
- `Direction`, `BoundingBox` and the geometry definitions are repeated in both EventFeature.json and LocationsSchema.json.
