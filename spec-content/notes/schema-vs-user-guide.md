# Schema notes: problems and User Guide differences (v1.1)

[Spec home](../README.md) › Notes

This page lists problems found in the **v1.1 JSON schemas** and places where they differ from the **User Guide (DRAFT Final, 2026-10-07)**. The schemas are the `schemas/1.1` folder on the `dev/v1.1` branch of [usdot-jpo-ode/road-disruptions-data-spec](https://github.com/usdot-jpo-ode/road-disruptions-data-spec/tree/dev/v1.1) (commit `e861046`, 2026-12-03), copied unchanged into [schemas/1.1](../../schemas/1.1). That branch carries the same User Guide PDF as before.

Each item marked *tested* was checked by running the [validator](../../tools/validate.js) on a test feed. For what changed between v1.0 and v1.1, see [Changes from v1.0 to v1.1](changes-v1.0-to-v1.1.md). The v1.0 version of this page is at the [`docs-v1.0` tag](https://github.com/sknick-iastate/RoadwayDisruptionSpec/blob/docs-v1.0/spec-content/notes/schema-vs-user-guide.md).

## Schema bugs

These are places where the schema cannot do what its own descriptions say.

1. **Numeric road weather observations are always rejected** (*tested*). [RoadWeatherObservation](../observations/objects/RoadWeatherObservation.md#observation-types) checks each observation against a `oneOf` that has a branch only for the 13 word-valued types. The other 82 of the 95 types, including `AirTemperature`, `PavementTemperature`, `RelativeHumidity` and `Visibility`, match no branch and fail. v1.0 had a branch for them. Also, `observationValue` is now typed `string`, so even with a branch a temperature would have to be sent as text (`"29.5"`). The upstream example passes only because it uses word-valued types.
2. **An Incident cannot have `restrictions`** (*tested*). [EventDetails](../events/objects/EventDetails.md) defines `restrictions` as an array of [Restriction](../events/objects/Restriction.md); [IncidentEvent](../events/event-types/IncidentEvent.md) defines it again as text. A value cannot be both, so any Incident that includes `restrictions` fails. Renaming the Incident text field (for example `traveler_restrictions`, as Planned Special Event and Detour use) would fix it.
3. **AVL `cameraLinks` accept anything** (*tested*). [AVLVehicle](../observations/objects/AVLVehicle.md) points to `CameraSchema.json#/definitions/Camera`, which is a container holding `Image` and `Video`, not a schema, so no check is applied. The upstream example passes with `{"url": …, "description": …}`, which matches neither camera shape. Event `cameraLinks` point to `Camera/Image` and `Camera/Video` correctly. The Events schema's own `Camera` definition has the same problem and is [not used](../events/objects/Camera.md).
4. **Keywords next to `$ref` are ignored.** In JSON Schema draft-07, a `$ref` replaces everything beside it. Pairs such as `"type": "string", "$ref": …` and the descriptions on `event_status`, `stationType`, `observationType` and others have no effect, and documentation tools will not show those descriptions.
5. **`cameraLinks` on events has `"minimum": 0`**, which applies only to numbers and does nothing on an array (`minItems` was probably meant).

## Requirements that look unintended

- **`reference_post_unit` is required on every event**, even when no reference post is given. In v1.0 it was required only alongside `beginning_reference_post` or `ending_reference_post`. The upstream example sets `"miles"` on all 120 events.
- **Every [Restriction](../events/objects/Restriction.md) needs a `unit`**, even restrictions with no value such as `no-trucks` or `local-access-only`. [UnitOfMeasurement](../events/enumerated-types/UnitOfMeasurement.md) still has no speed unit, so a `reduced-speed` restriction cannot carry its speed.
- **Every observation needs an `observationUnit`**, including word values such as `"ice"`. The upstream example uses placeholders such as `"enum"`, `"state"` and `"position"`.
- **`end_date` is required on every event**, including Incidents whose end is not yet known.

## Fields that are free text but described as fixed lists

The schema accepts any text in these fields. The reference pages flag them with ⚠️.

| Field | Description says | Schema has |
| --- | --- | --- |
| `incident_type` (Incident, Detour) | Type of incident (crash, HAZMAT spill …) | Text. [IncidentEventType](../events/enumerated-types/IncidentEventType.md) exists but nothing uses it. |
| `planned_special_event_type`, `road_weather_type` | Type of event | Text; no lists. The upstream example uses `"Parade"`, `"Snow"`. |
| `lanes_affected_status`, `lanes_affected_type` | "See enumeration of Lane Status / Lane Type" | Text. [LaneStatus](../events/enumerated-types/LaneStatus.md) and [LaneType](../events/enumerated-types/LaneType.md) exist but are not referenced. |
| `emergency_response_on_scene` | "See enumeration of Emergency Response On-Scene" | Text. No such enumeration exists. |
| `detour_active`, `mobile_work_zone_present`, `presence_of_detour_signs` | Yes/No | Text, not boolean. |
| `lanes_affected_amount` | Number of lanes | Text, not integer. |

There is also overlap between old and new fields, so producers can describe the same thing in two places that may disagree:

- `lanes_affected_*` duplicates the structured `lanes[]`.
- `associated_id` duplicates `core_details.related_events[]`.
- The text restriction fields duplicate `restrictions[]`.

## Event Specification vs the User Guide

**Now in the schema (were missing in v1.0):** the event-specific attributes of Figure 7 and Table 4, the event status (as `event_status`) and camera links. The guide's names map to the schema like this:

| Guide (Figure 7 / Table 4) | Schema v1.1 |
| --- | --- |
| eventType `road-weather`, `incident`, `planned-special-event`, `detour` | `core_details.event_type` = `Road Weather`, `Incident`, `Planned Special Event`, `Detour` |
| roadWeatherType · incidentType · plannedSpecialEventType | `road_weather_type` · `incident_type` · `planned_special_event_type` |
| roadwayName · roadwayDirectionality | `core_details.road_names` · `core_details.direction` |
| emergencyResponseOnScene · detourActive · Presence of Detour Signs | `emergency_response_on_scene` · `detour_active` · `presence_of_detour_signs` |
| Lanes Affected · Lane Status / Type | `lanes_affected_*` (text) and `lanes[]` |
| Traveler Restrictions · Traveler Impact / Advisory · Traveler Information | `traveler_restrictions` (Incident: `restrictions`, unusable) · `traveler_impact` / `traveler_advisory` · `traveler_information` |
| Weather Impact / Restrictions · Traveler Advisory (road weather) | `road_weather_impact` / `road_weather_restrictions` · `road_weather_advisory` |
| Mobile Work Zone · Associated ID · NWS Warning Link | `mobile_work_zone_present` · `associated_id` · `national_weather_service_warning` |
| Status: open / confirmed / updated / ended | `event_status` ([IncidentEventStatus](../events/enumerated-types/IncidentEventStatus.md)) |

**Still different:**

- **Required fields (Table 4).** The guide says Road Weather requires detourActive, and Incident requires emergencyResponseOnScene, detourActive and travelerRestrictions. In the schema these are optional (and Incident restrictions are unusable). Road name and direction are required for every event through `core_details`.
- **Names and placement (Chapter 5, Tables 1–2).** The guide uses `properties.eventType`, `properties.id`, `properties.timestamps` and `properties.location`. The schema uses `core_details.event_type`, `id` on the Feature, `start_date` / `end_date` / `core_details.update_date`, and `location_method` plus the verification flags.
- **Updated timestamp.** Chapter 9 says Road Weather, Incident and Planned Special Event conditionally require an updated timestamp; `core_details.update_date` is optional everywhere.
- **Location methods.** The guide lists point, start-end, polyline, polygon, point-radius and bounding box. [LocationMethod](../events/enumerated-types/LocationMethod.md) allows `Point`, `LineString`, `Polygon`, `MultiLineString`. A [BoundingBox](../shared/objects/BoundingBox.md) can only be added as the optional `bbox` member, not as the geometry. Detour does not require `location_method`.
- **Leftover text.** The Events schema's description still says "Event Feed v1.0". The `planned_special_event_type` description says "Type of Incident". The FeedInfo description says "Event feed" although both feeds now use it. Several descriptions still talk about work zones (`is_start_position_verified`, `organization_name`, `is_start_date_verified`).

## Observations

- **Chapter 9 example and Table 5 are out of date.** v1.1 removed the `roadWeatherStation` / `avlVehicle` / `CANbusVehicle` wrapper objects (their fields now sit directly in `properties`), moved `id` from `properties` to the Feature, and uses `timestamp` where the example has `date-time`.
- **IDs (Appendix F).** The guide says the observation ID identifies the file, with a new UUID each file. In v1.1 the file has its own `feedInfo.id`, and each Feature's `id` identifies that observation, which fits the guide's intent better than v1.0 did.
- **Location Method.** Appendix F lists it as mandatory; the Observation schema has no such field (every observation is a Point).
- **`observationIndex`** was removed from AVL and CAN bus observations; only road weather observations keep it.
- **Elevation** is in feet. GeoJSON (RFC 7946) defines the third coordinate as meters.
- **Units** (`observationUnit`) are free text and now required.
- **Upstream example.** It declares `"version": "1.0"` in a v1.1 feed. It also carries camelCase `contactName` and `updateFrequency`, which pass only because FeedInfo allows extra properties.

## Housekeeping

- **Fixed in v1.1:** the broken `$id` URLs (with `/blob/`) are gone; files now refer to each other by file name, so tools must load them from the same folder. Definitions are no longer repeated across files.
- **Mixed naming.** The `feedInfo` key is camelCase while its contents are snake_case. Event fields are snake_case except `cameraLinks`. Observation fields are camelCase except `data_source_id`. Two schema file names include the version (`Events_v1.1.json`) and four do not.
