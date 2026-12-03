# How the specifications relate to SAE V2X standards

[Spec home](../README.md) › Notes

This page compares the Roadway Disruptions Event and Observation specifications (v1.0) with the SAE V2X message standards, mainly **SAE J2945/3** (road weather) and **SAE J2945/4** (road safety). It also covers the **SAE J2735** message set they build on, and the **NTCIP 1204** and **ITIS (SAE J2540)** vocabularies that both sides draw from.

> [!NOTE]
> The SAE standards are paid documents. The scope statements below come from SAE's public abstracts (sources at the end). The field-level mappings to J2735 data elements come from general knowledge of J2735, not from the licensed text. Check them against a licensed copy before relying on them in a design.

## In one paragraph

The two families work at **different layers** and fit together. The Roadway Disruptions specs are **center-to-center data feeds**: GeoJSON over the web, published by an agency or vendor and read by traveler information services, map providers, TMCs and analysts, in the style of WZDx. The SAE standards define **over-the-air V2X messages**: compact ASN.1 messages (UPER or JER encoded) broadcast to and from vehicles by roadside units or cellular. In a typical deployment an agency system produces an **Event feed**, and a translator turns its events into J2735 messages (an RSM per J2945/4, or a TIM) for vehicles. In the other direction, vehicle and roadside weather messages (J2945/3 / J2735) are collected and published as an **Observation feed**.

```mermaid
flowchart LR
  subgraph Center["Agency / center systems"]
    atms["ATMS / TMC, RWIS, AVL"] --> ev["Event feed<br/>(this spec)"]
    obs["Observation feed<br/>(this spec)"]
  end
  subgraph V2X["V2X (SAE)"]
    rsu["Roadside unit /<br/>cellular V2X"]
    veh["Vehicles"]
  end
  ev -- "translate: J2945/4 RSM,<br/>J2735 TIM" --> rsu --> veh
  veh -- "J2945/3 road weather,<br/>J2735 BSM / probe data" --> rsu -- "aggregate" --> obs
  obs -. "evidence for" .-> ev
```

## What each SAE standard covers

| Standard | Scope (from SAE's public description) | Closest part of these specs |
| --- | --- | --- |
| **SAE J2945/3**, Requirements for Road Weather Applications (2020, revised 2022-01) | Interface requirements between vehicles and infrastructure for road weather applications, technology-agnostic. Use cases include giving road-weather traveler information to drivers and supporting road-weather response (maintenance) on specific roadways. Uses J2735 ASN.1; UPER or JER encoding. The 2022 revision aligned it with the latest J2735. | Vehicle → infrastructure: **Observation** spec (Road Weather, AVL and CAN bus branches). Infrastructure → vehicle: **Road Weather events**. |
| **SAE J2945/4**, Road Safety Applications (2023-05) | Roadside safety application interoperability over infrastructure-to-vehicle (I2V) communications using the Road Safety Message (RSM). Applications: curve speed warning, reduced speed zone warning, lane closure warning, dynamic traveler information, incident information. | **Event** spec: Incidents, Planned Special Events and Detours (and work zones via WZDx). |
| **SAE J2735**, V2X Message Set Dictionary | The message set both standards use, including BSM, probe vehicle data, TIM, RSM and the road weather message. | Source of the vehicle data elements the CAN bus branch mirrors. |
| **NTCIP 1204 v04**, Environmental Sensor Station (ESS) interface | Center-to-field vocabulary for road weather stations. | The Road Weather observation types and value lists. |
| **SAE J2540 (ITIS phrases)** | Standard codes for traveler information phrases used in TIM and RSM. | The (currently unused) incident type list. |

## Observation spec ↔ J2945/3 and J2735

**The road weather vocabulary is NTCIP 1204.** The observation types and value lists in [RoadWeatherObservation](../observations/objects/RoadWeatherObservation.md#observation-types) follow NTCIP 1204 ESS objects: for example [SurfaceStatusEnum](../observations/enumerated-types/SurfaceStatusEnum.md) (`dry`, `traceMoisture`, `iceWarning`, `absorptionAtDewpoint` …), [PrecipSituationEnum](../observations/enumerated-types/PrecipSituationEnum.md), [WindSensorSituationEnum](../observations/enumerated-types/WindSensorSituationEnum.md) and [VisibilitySituationEnum](../observations/enumerated-types/VisibilitySituationEnum.md). The `V4` suffix on names such as `MobileObservationPavementV4` and `CloudCoverSituationV4` points to objects added in NTCIP 1204 v04. J2735's weather data elements also draw on NTCIP 1204, so the value vocabulary lines up well with what J2945/3 carries.

**The CAN bus branch mirrors J2735 vehicle status data.** The [CANbusObservationType](../observations/enumerated-types/CANbusObservationType.md) values correspond to J2735 vehicle data that appears in the BSM and in probe data:

| Observation spec | J2735 data (verify against a licensed copy) |
| --- | --- |
| `Traction Control Status` | BrakeSystemStatus → TractionControlStatus |
| `Antilock Braking System (ABS) Status` | BrakeSystemStatus → AntiLockBrakeStatus |
| `Stability Control Status` | BrakeSystemStatus → StabilityControlStatus |
| `Automatic Light Sensor` | ExteriorLights |
| `Accelerometers` | AccelerationSet4Way |
| `Windshield Wiper Status` / `Windshield Wiper Intensity` (AVL branch) | WiperSet / WiperStatus / WiperRate |
| `Lidar`, `Radar` | No direct J2735 equivalent; sensor-sharing is covered by SAE J3224 (SDSM) |

**Where they differ:**

| Topic | Observation spec v1.0 | J2945/3 / J2735 |
| --- | --- | --- |
| Value typing | `observationValue` is free (`anyOf` number / string), with fixed lists only for road weather words. | Each data element has one type and fixed units; status values are fixed enumerations (for example traction control `unavailable / off / on / engaged`). |
| Status values | CAN bus allows `on` / `off` or any string. | J2735 distinguishes more states, such as *engaged* (actively intervening). For weather inference, "traction control engaged" is the useful signal; `on` loses it. |
| Units | `observationUnit` is free text (`degF`, `F` …). | Units are fixed by the data element (for example temperature in °C, speed in 0.02 m/s steps). |
| Elevation | Feet. | J2735 elevation is in 10 cm steps; GeoJSON (RFC 7946) uses meters. |
| Heading | `vehicleDirection` in degrees 0–360. | J2735 heading in 0.0125° steps; converts directly. |
| Time | ISO 8601 UTC string. | Compact time fields (DDateTime, minute-of-year + milliseconds). |
| Privacy | Persistent `vehicleId`. | V2X messages use temporary IDs that rotate for privacy. Aggregating J2735 data into this feed needs a stated policy on IDs. |

## Event spec ↔ J2945/4 (RSM) and TIM

J2945/4's five applications line up with event content as follows. "Has" means the Event schema v1.0 has a field for it.

| J2945/4 application | What the RSM needs (in general terms) | Event spec v1.0 |
| --- | --- | --- |
| **Incident information (INC)** | Incident location and extent, incident type (ITIS-coded), affected lanes, times. | Location and lanes: has ([Lane](../events/objects/Lane.md), `vehicle_lane_impact`). **Incident type: no.** [IncidentEventType](../events/enumerated-types/IncidentEventType.md) is defined but no field uses it. |
| **Lane closure warning (LCW)** | Which lanes are closed or shifted along a path. | Has: `lanes[]` with `order`, `status`, `type`, and [VehicleLaneImpact](../events/enumerated-types/VehicleLaneImpact.md). |
| **Reduced speed zone warning (RSZW)** | The reduced speed value and where it applies. | **Partial.** A `reduced-speed` [Restriction](../events/objects/Restriction.md) can be given, but [UnitOfMeasurement](../events/enumerated-types/UnitOfMeasurement.md) has no mph or km/h, so the speed value cannot be expressed. |
| **Dynamic traveler information (DTI)** | Advisory content, usually as ITIS codes plus text. | **Partial.** Free-text `description` only; no coded advisories. |
| **Curve speed warning (CSW)** | Curve geometry and advisory speed. | Out of scope (static roadway data, not a disruption). |

**Event types:**

- **Incident** maps to RSM incident information.
- **Planned Special Event** and **Detour** map to RSM dynamic traveler information, or to a J2735 TIM.
- **Road Weather** events are the infrastructure-to-vehicle side of J2945/3, the "road-weather traveler information to drivers" use case.

**ITIS alignment.** The [IncidentEventType](../events/enumerated-types/IncidentEventType.md) values (`traffic conditions`, `closures`, `roadwork`, `obstruction`, `unusual driving`, `mobile situation`, `restriction class`, `disasters`, `disturbances`, `winter driving restrictions`) match ITIS (SAE J2540) category names. This looks like an intent to align with the codes TIM and RSM use. It is incomplete:

- No field uses the list.
- It holds only category names, not ITIS phrase codes.
- `crash` is not an ITIS category name; ITIS groups crashes under *accidents and incidents*.

Carrying the ITIS code (an integer) beside the category would make translation to RSM/TIM lossless.

**Geometry and location:**

| Topic | Event spec v1.0 | RSM / TIM |
| --- | --- | --- |
| Shape | GeoJSON Point, LineString, Polygon, MultiLineString in WGS 84 degrees. | A reference point plus a path of offsets, or a region; lane-level detail along the path. |
| Lane position | `order` counted from the left-most lane. | Lane-level description relative to the path; a translator must map left-to-right order. |
| Direction | Traffic-flow words (`northbound`, `inner-loop` …). | Heading ranges or a path direction. A translator needs the LineString direction (from the start of the event in the direction of travel) to derive these. |
| Point events | A Point has no extent, so a vehicle cannot tell where the impact starts and ends. | RSM applications need an extent (a path or region) to trigger warnings. Point incidents need a buffer rule in the translator. |
| Timing | `start_date` / `end_date` required (end is required even when unknown). | Start time plus duration; open-ended events are allowed. Required `end_date` forces producers to invent an end time that then appears in vehicle warnings. |
| Verification | `is_start_position_verified` etc. | RSM has no direct equivalent, but verification matters for deciding which events are safe to broadcast as warnings. |

## Gaps that matter for V2X translation

If the working group wants Event and Observation feeds to drive J2945/3 and J2945/4 messages, these changes to the v1.0 schema would help, in rough priority order:

1. **Add an incident type field** that uses [IncidentEventType](../events/enumerated-types/IncidentEventType.md), and allow an optional ITIS code. INC and DTI need it.
2. **Add speed units** (`mph`, `km/h`) to UnitOfMeasurement, or a dedicated `reduced_speed_limit` field, so RSZW can be generated.
3. **Add a road weather type** for Road Weather events (the guide's `roadWeatherType`), preferably with NTCIP 1204 / ITIS alignment, so J2945/3 traveler information can be generated.
4. **Allow open-ended events** (make `end_date` optional for Incidents, or add an "unknown end" flag).
5. **Fix Observation value typing** for CAN bus and AVL: per-type value lists (for example `unavailable / off / on / engaged`) and fixed or enumerated units instead of free text.
6. **State the elevation unit consistently** (meters, as in GeoJSON and closer to J2735), or name the field `elevation_ft` to avoid silent errors.
7. **Document a vehicle-ID policy** for Observation feeds built from V2X data.

The other schema/guide differences that affect translation are listed in [Schema and User Guide differences](schema-vs-user-guide.md).

## Sources

- SAE J2945/3_202201, *Requirements for Road Weather Applications*: [SAE Mobilus](https://saemobilus.sae.org/standards/j29453_202201-requirements-road-weather-applications) · earlier edition [J2945/3_202003](https://saemobilus.sae.org/standards/j29453_202003-requirements-road-weather-applications) · [USDOT ITS Standards entry](https://www.standards.its.dot.gov/Standard/536)
- SAE J2945/4_202305, *Road Safety Applications*: [SAE Mobilus](https://saemobilus.sae.org/standards/j29454_202305-road-safety-applications) · [Caltrans research note on pairing WZDx with RSM (Task 4340)](https://dot.ca.gov/-/media/dot-media/programs/research-innovation-system-information/documents/research-notes/task4340-rns-05-25-a11y.pdf)
- SAE J2735, *V2X Communications Message Set Dictionary*: [J2735_202409 preview](https://webstore.ansi.org/preview-pages/SAE/preview_J2735_202409.pdf)
- NTCIP 1204 v04, ESS interface: [USDOT ITS Standards fact sheet](https://www.standards.its.dot.gov/Factsheets/Factsheet/24) · [NTCIP 1204 v05.04 user comment draft (ITE)](https://ite.org/ITEORG/assets/File/NTCIP%201204v0504_UCD.pdf)
