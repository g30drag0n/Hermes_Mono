# Architecture

## Flat MVP Architecture

The flat MVP is designed to validate the core value proposition — will restaurant
operators act on supply chain alerts — before investing in the full pipeline.

### Pipeline Stages

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  1. Ingest  │───▶│  2. Enrich  │───▶│  3. Match   │───▶│  4. Alert   │───▶│  5. Decide  │
│             │    │             │    │             │    │             │    │             │
│ RSS / news  │    │LLM enrichmt │    │ Ingredient  │    │Alert builder│    │LLM decision │
│ one feed    │    │commodity    │    │ matcher     │    │affected     │    │suggestions  │
│ to start    │    │region       │    │keyword→ing  │    │ingredients  │    │             │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                                                                     │
                                                                                     ▼
                                                                           ┌─────────────────┐
                                                                           │  Notification   │
                                                                           │ email/Slack/    │
                                                                           │ webhook         │
                                                                           └─────────────────┘
```

### Flat Canonical (Postgres)

```
┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│  commodity_keyword   │  │  ingredient_upload   │  │     alert_log        │
│                      │  │                      │  │                      │
│  id                  │  │  id                  │  │  id                  │
│  keyword             │  │  restaurant_id       │  │  restaurant_id       │
│  commodity           │  │  ingredient_id       │  │  ingredient_id       │
│                      │  │  ingredient_name     │  │  headline            │
│                      │  │  commodity           │  │  suggestions (JSON)  │
│                      │  │  supplier            │  │  sent_at             │
│                      │  │  uom                 │  │                      │
└──────────────────────┘  └──────────────────────┘  └──────────────────────┘
```

### Grocer Onboarding Flow

```
CSV upload
    → parse ingredient rows
    → LLM infers commodity per ingredient
    → confirmation screen (user corrects errors)
    → persist to ingredient_upload
```

### Deferred Components

The following are designed and planned but not built in the flat MVP:

- NOAA ingestion service
- USDA ingestion service
- Event normalization service
- Entity extraction service
- Correlation engine
- `external_alias` table
- `canonical_product_region` table
- Neo4j graph canonical
- Databricks streaming analytics

---

## Full Architecture (Future)

### Pipeline

```
Ingestion → Normalization → Entity Extraction → Correlation Engine → Mapping/Intelligence
```

### Stage Responsibilities

| Stage | Responsibility |
|-------|---------------|
| Ingestion | Source-agnostic feed collection (RSS, NOAA, USDA, sensors) |
| Normalization | Canonical event schema, date/unit/geo standardization |
| Entity Extraction | Crops, regions, disruption types, confidence scores |
| Correlation Engine | Event-to-crop correlation, event-to-event correlation |
| Mapping/Intelligence | Canonical product → ingredient clusters → alerts |

### Canonical Layer (Full Architecture)

```
external_alias              ← synonym table, resolves feed language to canonical
      ↓
canonical_product           ← identity + intrinsic attributes
      ↓
canonical_product_region    ← geographic/seasonal context
      ↓
ingredient_upload           ← restaurant-specific ingredient mappings
      ↓
menu_item                   ← menu item to ingredient relationships
```

### Neo4j Graph Model

When migrated to Neo4j, the canonical becomes a traversable graph:

```
(ExternalAlias)-[:RESOLVES_TO]->(CanonicalProduct)
(CanonicalProduct)-[:GROWN_IN]->(Region)
(Region)-[:HAS_SEASON]->(Season)
(CanonicalProduct)-[:MAPS_TO]->(Ingredient)
(Ingredient)-[:USED_IN]->(MenuItem)
```

Alert query example:
```cypher
MATCH (e:Event)-[:AFFECTS]->(r:Region)
      <-[:GROWN_IN]-(p:CanonicalProduct)
      -[:MAPS_TO]->(i:Ingredient)
      <-[:USES]-(m:MenuItem)
WHERE m.restaurantId = $restaurantId
RETURN m, i, p, r, e
```

### Databricks Integration (Future)

Databricks taps Confluent Cloud topics via Structured Streaming:

```
Confluent Cloud
    enriched.events  ──▶  Databricks Structured Streaming
    alert.log        ──▶  Databricks Structured Streaming
                                    ↓
                            Delta Lake tables
                                    ↓
                    ┌───────────────────────────┐
                    │  Analytics / ML models    │
                    │  Seasonal pattern detect  │
                    │  Predictive alerts        │
                    │  Dashboard feeds          │
                    └───────────────────────────┘
```

**Bronze layer:** Raw stream from Kafka
**Silver layer:** Cleaned, structured Delta tables
**Gold layer:** Aggregated business-ready tables for dashboards and ML

### Hardware / Sensor Layer (Future)

Additional ingestion sources that plug into existing pipeline:

```
Field sensors      → raw.field      (soil moisture, temperature, crop health)
Fleet sensors      → raw.fleet      (GPS, temperature, humidity in trucks)
DC sensors         → raw.warehouse  (inventory levels, temperature)
```

Near-term path: partner with existing platforms (John Deere Operations Center,
Sensitech cold chain) before building proprietary hardware.

---

## Cloud Architecture

```
Azure App Service        (enrichment service — deployed)
        ↓
Confluent Cloud          (Kafka topics)
        ↓
OpenAI API               (LLM enrichment — /v1/responses)
        ↓
Azure PostgreSQL          (commodity_keyword, ingredient_upload, alert_log)
```

### Azure App Service Requirements

- Java 17 runtime
- Always On enabled (Basic tier minimum)
- Environment variables set via Application Settings

### Environment Variables

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | OpenAI API key |
| `CONFLUENT_BOOTSTRAP_SERVERS` | Confluent bootstrap URL |
| `CONFLUENT_API_KEY` | Confluent API key |
| `CONFLUENT_API_SECRET` | Confluent API secret |
| `SPRING_DATASOURCE_URL` | Postgres connection string |
| `SPRING_DATASOURCE_USERNAME` | Postgres username |
| `SPRING_DATASOURCE_PASSWORD` | Postgres password |
| `JWT_SECRET` | Base64 HMAC key, at least 32 bytes decoded (onboarding-service, required) |
| `ADMIN_USERNAME` | Admin login username (onboarding-service, required) |
| `ADMIN_PASSWORD` | Admin login password (onboarding-service, required) |
