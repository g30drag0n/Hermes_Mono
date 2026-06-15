# Supply Chain Intelligence — Claude Code Context

This file captures the full context of the architectural design session for this project.
Read this file and all files in `/docs` before making any suggestions or writing any code.

## Project Overview

A supply chain intelligence platform that ingests news, weather, and agriculture feeds,
enriches them via LLM, and maps disruptions to a restaurant's specific ingredients and
menu items — firing actionable alerts with decision suggestions.

**Current stage:** Flat MVP — enrichment service is built and deployed. Next step is the
SKU matcher (ingredient matcher).

**Stack:**
- Java 17
- Spring Boot 3.2.5
- Apache Kafka (Confluent Cloud)
- PostgreSQL
- Maven
- Azure App Service (deployment target)
- OpenAI API (`/v1/responses` endpoint, `gpt-4o-mini`)

---

## Target Customer

**Primary:** Regional restaurant chains (5-50 locations)
**Initial target market:** St. Louis, MO
**Dream first customer:** Panera Bread (HQ in St. Louis)
**Secondary targets:** Lion's Choice, regional restaurant groups, hospital/university dining

**Why restaurants over grocers:** Originally designed for grocers but pivoted to restaurants
to create legal distance from current employer. Architecture is identical — only the
canonical and data layer change. Restaurants think in ingredients and menu items rather
than SKUs.

---

## Architecture

See `/docs/architecture.md` for full details.

**Flat MVP pipeline:**
```
Ingest → Enrich → Match → Alert → Decide → Notify
```

**Full architecture pipeline (future):**
```
Ingestion → Normalization → Entity Extraction → Correlation Engine → Mapping/Intelligence
```

**Future additions (in order):**
1. Neo4j — replace Postgres canonical with graph database
2. Databricks — streaming analytics via Confluent Cloud Kafka topics
3. Hardware/sensors — field sensors, cold chain monitoring, fleet tracking

---

## Kafka Topics

| Topic | Producer | Consumer |
|-------|----------|----------|
| `raw.news` | RSS ingestion service | Enrichment service |
| `raw.weather` | NOAA ingestion service | Enrichment service |
| `raw.supplyChain` | USDA/supply chain service | Enrichment service |
| `enriched.events` | Enrichment service | SKU/ingredient matcher |
| `alert.log` | Alert service | Databricks (future) |

---

## Databases

**PostgreSQL (MVP):**
- `commodity_keyword` — canonical commodity list
- `ingredient_upload` — restaurant ingredient mappings (was `sku_upload` in grocery version)
- `menu_item` — menu item to ingredient relationships
- `alert_log` — record of alerts sent

**Redis (deferred):** Not needed for MVP. `@PostConstruct` loads commodity list into memory
at startup. Redis becomes relevant when multiple service instances need a shared cache.

**Neo4j (future):** Will replace Postgres as the canonical store when relationship
traversal complexity demands it.

---

## Data Model

See `/docs/data-model.md` for full schema details and POJOs.

**Identity resolution chain:**
```
external language (news/weather feeds)
        ↓
external_alias (future — full architecture)
        ↓
canonical_product / commodity_keyword (flat MVP)
        ↓
ingredient_upload (restaurant ingredient mappings)
        ↓
menu_item (menu item relationships)
        ↓
alert
```

---

## What Is Built

**enrichment-service** — complete Spring Boot project (zipped and delivered).

Consumes `raw.news`, `raw.weather`, `raw.supplyChain` from Confluent Cloud, calls
OpenAI API to extract commodity/region/disruption type, publishes to `enriched.events`.

Key decisions made:
- `@PostConstruct` loads commodity list from Postgres once at startup — no Redis needed
- Commodity list injected into LLM prompt to standardize extraction output
- Log and skip strategy for failed/incomplete extractions (null commodity or disruptionType)
- Markdown stripping before JSON parse (OpenAI sometimes wraps response in code fences)
- Article ID generated at ingestion time (UUID or URL hash for deduplication)

---

## What To Build Next

**1. Ingredient matcher service** — consumes `enriched.events`, joins commodity to
restaurant ingredients via `ingredient_upload`, produces matched ingredient list.

**2. Alert builder** — assembles alert object from matched ingredients + menu items.

**3. LLM decision engine** — takes structured alert, generates 2-3 actionable suggestions.

**4. Notification service** — fires alert + suggestions via email/Slack/webhook,
persists to `alert_log`.

**5. Grocer/restaurant onboarding flow** — CSV upload → LLM infers commodity per
ingredient → confirmation screen → persist to `ingredient_upload`.

---

## Important Decisions & Rationale

See `/docs/decisions.md` for full decision log.

- **Kafka over direct calls** — decouples pipeline stages, independently scalable
- **Flat MVP before full architecture** — validate alert usefulness before building
  entity extraction service, correlation engine, Neo4j
- **LLM for enrichment** — fastest path to working extraction; optimize later with
  spaCy or keyword pre-filter if token costs become concern
- **Produce-only canonical to start** — ~40-50 products covers full restaurant produce
  section, highest urgency category, loudest disruption signals
- **Restaurant pivot from grocery** — same architecture, different canonical/customer,
  menu item layer adds additional data moat depth
- **OpenAI `/v1/responses` endpoint** — newer endpoint, request uses `instructions`
  and `input` fields, response parsed via `output[0].content[0].text`
- **Ingredient commodity inferred not user-supplied** — LLM infers commodity from
  ingredient name at onboarding, confirmed by user on confirmation screen

---

## Moat Analysis

1. **Canonical layer** — hand-curated domain knowledge, takes time to build correctly
2. **Ingredient/SKU mapping** — proprietary per-customer data, compounds with each onboard
3. **Menu item layer** — restaurant-specific, maps disruptions to revenue impact
4. **Confirmation feedback loop** — user corrections improve canonical over time
5. **Sensor data (future)** — proprietary field/cold chain data unavailable to competitors

---

## Pricing Model

- Free pilot: 90 days, all locations, weekly feedback call
- Post-pilot: base fee $500/month + $75-100/location/month
- Target: 15 paying chains at 24 months (~$75K MRR)

---

## Legal Note

Project was pivoted from grocery to restaurant due to current employer being a grocery
chain. Consult an employment attorney regarding IP assignment clauses before proceeding.
Build only on personal equipment and personal time.
