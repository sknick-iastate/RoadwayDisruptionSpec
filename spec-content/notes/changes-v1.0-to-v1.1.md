# Changes from v1.0 to v1.1

[Spec home](../README.md) › Notes

A summary of what changed between the v1.0 schemas (`develop` branch) and the v1.1 schemas (`dev/v1.1` branch, commit `e861046`) of [usdot-jpo-ode/road-disruptions-data-spec](https://github.com/usdot-jpo-ode/road-disruptions-data-spec). It is written for producers updating a v1.0 feed. Problems in v1.1 itself are on the [Schema notes](schema-vs-user-guide.md) page.

The v1.0 reference is kept at the git tag [`docs-v1.0`](https://github.com/sknick-iastate/RoadwayDisruptionSpec/tree/docs-v1.0/spec-content), and the [validator](../../tools/validate.js) still checks v1.0 feeds.

## Files

| v1.0 | v1.1 |
| --- | --- |
| EventFeed.json + EventFeature.json | [Events_v1.1.json](../../schemas/1.1/Events_v1.1.json) |
| Observations.json | [Observations_v1.1.json](../../schemas/1.1/Observations_v1.1.json) |
| FeedInfo.json (Event feed only) | [FeedInfo.json](../../schemas/1.1/FeedInfo.json), shared by both feeds |
| LocationsSchema.json (repeated in EventFeature.json) | [LocationsSchema.json](../../schemas/1.1/LocationsSchema.json), the only copy; adds the Observation Point geometry |
| (inline in Observations.json) | [EnumerationsSchema.json](../../schemas/1.1/EnumerationsSchema.json), new |
| (Camera defined but unused) | [CameraSchema.json](../../schemas/1.1/CameraSchema.json), new |

`$id` URLs were removed; files now refer to each other by file name.

## Feed header (both feeds)

| v1.0 | v1.1 |
| --- | --- |
| Event: `feed_info` | `feedInfo` ([FeedInfo](../shared/objects/FeedInfo.md)) |
| Observation: `feedInfo` (`publisher`, `timestamp`, `frequency`, camelCase) and a top-level `dataSources` | `feedInfo`, the same object as the Event feed; data sources move inside it as `data_sources` |
| — | `feedInfo.id` (UUID for this file), **required** |
| `update_frequency` | `published_frequency` |
| `update_date-time` | `published_date_time` |
| Observation feed had no `version` or `license` | `version` and `license` **required** for both feeds |
| Data source `update_frequency` / `update_date-time` (Observation: `frequency` / `timestamp`) | [FeedDataSource](../shared/objects/FeedDataSource.md) `collection_frequency` / `collection_date_time` |
| Observation `dataSourceId`, `organizationName` | `data_source_id`, `organization_name` |

## Event feed

**New event-specific fields.** Each event type now has its own fields. New required fields are in **bold**:

| Event type | New fields |
| --- | --- |
| [Incident](../events/event-types/IncidentEvent.md) | **`incident_type`**, `lanes_affected_amount`, `lanes_affected_numbered`, `lanes_affected_text`, `lanes_affected_status`, `lanes_affected_type`, `emergency_response_on_scene`, `detour_active`, `traveler_impact`, `restrictions` (text; conflicts with the shared array), `traveler_advisory`, `mobile_work_zone_present`, `associated_id` |
| [Planned Special Event](../events/event-types/PlannedSpecialEvent.md) | **`planned_special_event_type`**, `planned_special_event_name`, `traveler_impact`, `traveler_restrictions`, `traveler_advisory`, `mobile_work_zone_present`, `associated_id` |
| [Road Weather](../events/event-types/RoadWeatherEvent.md) | **`road_weather_type`**, `lanes_affected_*` (as Incident), `detour_active`, `road_weather_impact`, `road_weather_restrictions`, `road_weather_advisory`, `mobile_work_zone_present`, `associated_id`, `national_weather_service_warning` |
| [Detour](../events/event-types/DetourRoadEvent.md) | **`incident_type`**, `emergency_response_on_scene`, `presence_of_detour_signs`, `traveler_restrictions`, `traveler_information`, `mobile_work_zone_present`, `associated_id` |

**Shared fields ([EventDetails](../events/objects/EventDetails.md)):**

- `event_status` is new and optional, and uses [IncidentEventStatus](../events/enumerated-types/IncidentEventStatus.md) (open / confirmed / updated / ended).
- `cameraLinks` is new and optional: a list of [CameraImage](../shared/objects/CameraImage.md) or [CameraVideo](../shared/objects/CameraVideo.md).
- `reference_post_unit` is now **required on every event**; in v1.0 it was required only with a reference post.

**Other event changes:**

- [Restriction](../events/objects/Restriction.md): `unit` is now **required**, even without a `value`.
- [EventFeature](../events/objects/EventFeature.md): `id` must now be a UUID (`format: uuid`).
- Geometry, Direction and BoundingBox now come from the shared [LocationsSchema.json](../shared/README.md). The allowed geometry types are unchanged.

## Observation feed

- **Feature `id` moved** from `properties.id` to the Feature itself (`features[].id`), required.
- **No more source wrapper objects.** v1.0 had `properties.roadWeatherStation`, `properties.avlVehicle` and `properties.CANbusVehicle`. In v1.1 those fields (`stationId`, `vehicleId`, `observations` …) sit directly in `properties`, next to `observationSource`.
- **`properties.data_source_id`** (UUID) is new and required ([ObservationSourceBase](../observations/objects/ObservationSourceBase.md)).
- **Road weather observations** ([RoadWeatherObservation](../observations/objects/RoadWeatherObservation.md)):
  - `observationType` is now checked against [RoadWeatherObservationTypeEnum](../observations/enumerated-types/RoadWeatherObservationTypeEnum.md).
  - `observationValue` is typed text.
  - `observationUnit` is required.
  - Numeric types now fail validation (see [Schema notes](schema-vs-user-guide.md#schema-bugs)).
- **AVL and CAN bus observations:** `observationUnit` is required and `observationIndex` was removed. AVL `cameraLinks` now refer to the camera schema, but not in a way that is checked.
- **Enumerations** moved to EnumerationsSchema.json with new names: StationType → `RoadWeatherStationTypeEnum`, VehicleType → `VehicleTypeEnum`, AVL / CAN bus observation types → `AVLObservationTypeEnum` / `CANbusObservationTypeEnum`, AVL status words → `AVLObservationValueEnum`. Their values did not change.
- Vehicles and stations no longer forbid extra properties (they now sit in `properties` alongside the shared fields).

## Converting a v1.0 feed

**Event feed:**

1. Rename `feed_info` → `feedInfo`, then `update_frequency` → `published_frequency` and `update_date-time` → `published_date_time`.
2. Add `feedInfo.id` with a new UUID for each file.
3. In each data source, rename the two update fields to `collection_frequency` and `collection_date_time`.
4. On every event, add `reference_post_unit`, and add the new required type field: `incident_type`, `planned_special_event_type`, `road_weather_type`, or `incident_type` for Detours.
5. Give every restriction a `unit`, and remove `restrictions` from Incidents until the conflict is fixed.

**Observation feed:**

1. Replace the header with the shared FeedInfo, adding `id`, `version` and `license`, and move `dataSources` into `feedInfo.data_sources`.
2. Move each `properties.id` up to the Feature.
3. Add `properties.data_source_id`.
4. Lift the fields out of `roadWeatherStation` / `avlVehicle` / `CANbusVehicle` into `properties`.
5. Add `observationUnit` to every observation.
6. Remove `observationIndex` from AVL and CAN bus observations.
7. Drop numeric road weather observations, which cannot validate in v1.1.
