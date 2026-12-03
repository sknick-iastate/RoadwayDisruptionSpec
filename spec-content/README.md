# Roadway Disruptions Data Specifications v1.1

This is the clickable reference for the two Roadway Disruptions data specifications. Every object, event type and list of allowed values has its own page, generated from the [v1.1 JSON schemas](../schemas/1.1). Each field links to the page for its type, and each page lists the objects that use it.

> [!IMPORTANT]
> **v1.1 is a draft** on the upstream `dev/v1.1` branch, and it has bugs that make some valid-looking data fail, notably numeric road weather observations and Incident restrictions. See [Schema notes](notes/schema-vs-user-guide.md). For v1.0, see [Versions](#versions).

| | [Event Specification](events/README.md) | [Observation Specification](observations/README.md) |
| --- | --- | --- |
| Answers | What happened, where, and what do travelers need to know? | What was measured, where and when, and what was the value? |
| Covers | Incident, Planned Special Event, Road Weather, Detour | Road Weather station, Automatic Vehicle Location (AVL), Vehicle CAN bus |
| One Feature is | One event | One observation record from one source |
| Geometry | Point, LineString, Polygon or MultiLineString | Point |
| Branch point | `properties.core_details.event_type` | `properties.observationSource` |
| Feed header | [`feedInfo`](shared/objects/FeedInfo.md) (shared) | [`feedInfo`](shared/objects/FeedInfo.md) (shared) |
| Start here | [EventFeed](events/objects/EventFeed.md) | [ObservationFeed](observations/objects/ObservationFeed.md) |
| Example | [event-feed.geojson](../examples/v1.1/event-feed.geojson) | [observation-feed.geojson](../examples/v1.1/observation-feed.geojson) |

The feed header, geometry and camera definitions are [shared by both specs](shared/README.md).

## Event Specification: quick links

- **Event types:** [Incident](events/event-types/IncidentEvent.md) · [Planned Special Event](events/event-types/PlannedSpecialEvent.md) · [Road Weather](events/event-types/RoadWeatherEvent.md) · [Detour](events/event-types/DetourRoadEvent.md)
- **Which fields each event type has and requires:** [requirements matrix](events/README.md#requirements-by-event-type)
- **Common information:** [EventFeature](events/objects/EventFeature.md) (`id`, geometry) · [EventCoreDetails](events/objects/EventCoreDetails.md) (type, road, direction) · [EventDetails](events/objects/EventDetails.md) (dates, status, verification, lanes, restrictions, cameras)
- **Allowed values:** [EventType](events/enumerated-types/EventType.md) · [Direction](shared/enumerated-types/Direction.md) · [LocationMethod](events/enumerated-types/LocationMethod.md) · [IncidentEventStatus](events/enumerated-types/IncidentEventStatus.md) · [VehicleLaneImpact](events/enumerated-types/VehicleLaneImpact.md) · [LaneStatus](events/enumerated-types/LaneStatus.md) · [LaneType](events/enumerated-types/LaneType.md) · [RestrictionType](events/enumerated-types/RestrictionType.md) · [UnitOfMeasurement](events/enumerated-types/UnitOfMeasurement.md) · [RelatedEventType](events/enumerated-types/RelatedEventType.md)

## Observation Specification: quick links

- **Sources:** [Road Weather](observations/objects/RoadWeatherStation.md) · [AVL](observations/objects/AVLVehicle.md) · [Vehicle CAN bus](observations/objects/CANbusVehicle.md)
- **Records:** [RoadWeatherObservation](observations/objects/RoadWeatherObservation.md) (with the [list of observation types](observations/objects/RoadWeatherObservation.md#observation-types)) · [AVLObservation](observations/objects/AVLObservation.md) · [CANbusObservation](observations/objects/CANbusObservation.md)
- **Allowed values:** [ObservationSource](observations/enumerated-types/ObservationSource.md) · [RoadWeatherStationTypeEnum](observations/enumerated-types/RoadWeatherStationTypeEnum.md) · [AVLObservationTypeEnum](observations/enumerated-types/AVLObservationTypeEnum.md) · [CANbusObservationTypeEnum](observations/enumerated-types/CANbusObservationTypeEnum.md) · [all road weather value lists](observations/README.md#road-weather-values)

## How the specifications fit together

```mermaid
flowchart LR
  subgraph EV["Event feed"]
    ef["EventFeature"] --> et{"event_type"}
    et --> i["Incident"]
    et --> p["Planned Special Event"]
    et --> r["Road Weather"]
    et --> d["Detour"]
  end
  subgraph SH["Shared"]
    fi["feedInfo"]
    geo["geometry"]
    cam["cameras"]
  end
  subgraph OB["Observation feed"]
    of["ObservationFeature"] --> os{"observationSource"}
    os --> rw["Road Weather station"]
    os --> avl["AVL vehicle"]
    os --> can["Vehicle CAN bus"]
  end
  EV --- SH --- OB
  i -. "related_events" .-> r
  i -. "related_events" .-> d
  rw -. "context for" .-> r
```

Events and observations work together. For example, road weather observations can be the evidence behind a Road Weather event, and a crash caused by ice is recorded as an Incident that refers to the Road Weather event through `related_events`. The specifications build on the [Work Zone Data Exchange (WZDx)](https://github.com/usdot-jpo-ode/wzdx) / Connected Work Zone structure, which is why many Event field names match WZDx.

## Rules that apply everywhere

- **UUIDs.** Each file gets a new UUID (`feedInfo.id`). Each event gets a UUID the first time it is entered and keeps it until the event closes; a secondary event gets its own UUID and is linked through `related_events`. A data source (the contributing agency) keeps one UUID for good. (User Guide, Chapter 3.)
- **UTC timestamps** in RFC 3339 / ISO 8601 form, for example `2026-12-03T15:00:00Z`.
- **Coordinate order** is longitude, then latitude: `[-93.70, 41.60]`. Reversing them is a common error.
- **The schema is the authority.** If the User Guide and the schema disagree, the schema wins for implementation and validation.

## Notes

- [Schema notes](notes/schema-vs-user-guide.md): bugs in v1.1, and where it differs from the User Guide
- [Changes from v1.0 to v1.1](notes/changes-v1.0-to-v1.1.md), with steps to convert a v1.0 feed
- [SAE V2X alignment](notes/sae-v2x-alignment.md): how the specs relate to SAE J2945/3, J2945/4, J2735, NTCIP 1204 and ITIS

## Versions

| Version | Reference | Schemas | Examples |
| --- | --- | --- | --- |
| **1.1** (draft, upstream `dev/v1.1`) | this site | [schemas/1.1](../schemas/1.1) | [examples/v1.1](../examples/v1.1) |
| 1.0 (upstream `develop`) | [docs-v1.0 tag](https://github.com/sknick-iastate/RoadwayDisruptionSpec/tree/docs-v1.0/spec-content) | [schemas/1.0](../schemas/1.0) | [examples/v1.0](../examples/v1.0) |

The validator checks feeds of either version:

```sh
npm install
node tools/validate.js path/to/your-feed.geojson
```

---
Descriptions marked † on the reference pages are not in the schema. They come from the User Guide or were written for these docs, and are kept in [tools/supplemental.json](../tools/supplemental.json).
