# Decision Log

Key architectural and product decisions made during design session,
with rationale. Reference before proposing changes.

---

## Architecture Decisions

### ADR-001: Kafka as message broker
**Decision:** Use Confluent Cloud Kafka for all inter-service communication.
**Rationale:** Decouples pipeline stages, independently scalable, native Databricks
integration for future analytics layer. Even at MVP scale avoids painful rewrite later.
**Topics:** `raw.news`, `raw.weather`, `raw.supplyChain`, `enriched.events`, `alert.log`

---

### ADR-002: Flat MVP before full architecture
**Decision:** Build flat 5-stage pipeline before full normalization/entity extraction/
correlation engine architecture.
**Rationale:** Validate that restaurant operators will act on alerts before investing
in complex pipeline. Full architecture is designed and documented but deferred.
**Flat MVP stages:** Ingest → Enrich → Match → Alert → Decide → Notify
**Full pipeline:** Ingestion → Normalization → Entity Extraction → Correlation → Mapping/Intelligence

---

### ADR-003: LLM for enrichment
**Decision:** Use OpenAI API (`gpt-4o-mini`, `/v1/responses` endpoint) for entity extraction.
**Rationale:** Fastest path to working extraction. Traditional NLP (spaCy) would take
weeks to train; LLM takes a day to prompt. Sets quality ceiling to optimize toward later.
**Future optimization:** Keyword pre-filter before LLM call to reduce token costs when
volume increases. spaCy or similar for structured/semi-structured sources.
**Endpoint details:** POST to `/v1/responses`, request uses `instructions` + `input` fields,
response parsed via `output[0].content[0].text`.

---

### ADR-004: Commodity list injected into LLM prompt
**Decision:** Load commodity list from `commodity_keyword` table and inject into LLM
prompt as a constrained list.
**Rationale:** Without constraints LLM returns free-form commodity text ("romaine",
"romaine lettuce", "romaine lettuce crops") that breaks downstream joins. Constrained
list produces standardized output.
**Implementation:** `@PostConstruct` in `EnrichmentService` loads list once at startup.
Passed as parameter to `LlmClient.extract()`. No Redis needed at MVP scale.

---

### ADR-005: @PostConstruct over Redis cache
**Decision:** Load commodity list into memory at startup via `@PostConstruct` rather
than using Redis cache.
**Rationale:** List is ~40-50 strings, fits in memory trivially, changes only when
canonical is manually updated, no need for distributed cache with single service instance.
Redis becomes relevant when multiple enrichment service instances need shared cache.

---

### ADR-006: Log and skip error strategy
**Decision:** Log and skip on LLM enrichment failures or incomplete extractions
(null commodity or disruptionType).
**Rationale:** Simpler than dead letter queue or retry with backoff at MVP scale.
Acceptable data loss — not every article is relevant. Alert quality over alert quantity.
**Implementation:** `EnrichmentService.enrich()` catches all exceptions and logs warning.
Null check on commodity and disruptionType before publishing to `enriched.events`.

---

### ADR-007: Markdown stripping before JSON parse
**Decision:** Strip markdown code fences from LLM response before parsing as JSON.
**Rationale:** OpenAI sometimes wraps JSON response in ```json ``` code fences despite
instructions not to. Stripping prevents `JsonProcessingException` and silent skips.
**Implementation:** `text.replace("```json", "").replace("```", "").trim()` before
`objectMapper.readValue()`.

---

### ADR-008: URL hash for article ID
**Decision:** Generate article ID at ingestion time as SHA-256 hash of URL (first 16 chars).
**Rationale:** UUID generates different ID for same article on re-fetch, causing duplicate
processing. URL hash is stable and deterministic — same article always gets same ID.
**Fallback:** UUID if hash generation fails.

---

### ADR-009: Commodity inferred at onboarding, not user-supplied
**Decision:** LLM infers commodity from ingredient name during CSV onboarding rather
than asking user to fill in commodity field.
**Rationale:** Restaurant operators think in ingredient names, not commodity categories.
User-supplied commodities are inconsistent and create data quality problems.
**Flow:** CSV upload → LLM infers commodity → confirmation screen → user corrects errors
→ persist to ingredient_upload.

---

### ADR-010: Postgres for MVP canonical, Neo4j deferred
**Decision:** Use Postgres for flat MVP canonical. Neo4j planned for full architecture.
**Rationale:** Neo4j adds operational complexity for multi-hop traversals that aren't
needed at MVP scale. Postgres handles lookup, relationship, and hierarchical mapping
adequately for 40-50 produce commodities.
**Migration path:** Postgres → Neo4j when correlation engine query complexity demands it.
Design canonical schema with graph migration in mind — clean relationship modeling now
means mechanical migration later.

---

### ADR-011: Restaurant pivot from grocery
**Decision:** Target restaurant chains instead of grocery chains.
**Rationale:** Current employer is a grocery chain (Save a Lot corporate). Direct overlap
creates IP assignment risk. Restaurant operators are a different customer segment — not
Save a Lot's business. Architecture is identical, only canonical and customer change.
**Additional benefit:** Menu item layer (ingredient → menu item mapping) creates deeper
data moat than grocery SKU mapping alone.

---

### ADR-012: Menu item mapping layer
**Decision:** Add `menu_item` table mapping menu items to ingredient IDs.
**Rationale:** Restaurants think in menu items, not ingredients. Alert that says "your
Caesar Salad is at risk" is more actionable than "romaine lettuce commodity disruption."
Menu item layer enables revenue impact estimation (affected covers, affected revenue).
**Status:** Designed, not yet built. Build alongside ingredient matcher service.

---

### ADR-013: Alert.log published to both Postgres and Kafka
**Decision:** When alert service is built, write to both `alert_log` Postgres table
and `alert.log` Kafka topic.
**Rationale:** Postgres for operational queries and alert history UI. Kafka topic for
future Databricks streaming analytics without requiring ETL from Postgres.

---

## Product Decisions

### PDR-001: Start with produce only
**Decision:** Seed canonical with produce commodities only (~40-50 products).
**Rationale:** Highest urgency category (shortest shelf life, most weather-sensitive),
loudest disruption signals in news feeds, SKU surface area is manageable, grocers/
restaurants feel produce pain most acutely.
**Expansion path:** Produce → Dairy/Meat → Packaged goods

---

### PDR-002: Free pilot strategy
**Decision:** First 2-3 customers get 90-day free pilot.
**Rationale:** Charging before proving value creates churn and bad word of mouth in
relationship-driven industry. Testimonials and case studies from pilots are worth more
than early revenue.
**Post-pilot pricing:** Base $500/month + $75-100/location/month

---

### PDR-003: Target regional restaurant chains
**Decision:** Target regional chains (5-50 locations) not independents.
**Rationale:** Independents have high failure rates (~60% in year one). Chains have
stable budget, multiple locations justify higher contract value, decision makers have
real authority. St. Louis targets: Panera Bread (HQ), Lion's Choice, regional groups.

---

### PDR-004: Suggestions framed as recommendations not directives
**Decision:** LLM decision suggestions use "you may want to consider" framing.
**Rationale:** Restaurant operators making real purchasing decisions need to trust the
system. Directive framing feels adversarial early. Recommendation framing builds trust
incrementally. Assertiveness increases as alert history proves out.

---

### PDR-005: Distributor partnership as medium-term goal
**Decision:** Pursue food distributor partnership (Sysco, US Foods) as medium-term
distribution strategy.
**Rationale:** Sysco serves 700,000+ restaurant customers. Partnership gives data
(order history) and distribution simultaneously. More defensible than direct sales.
Requires proving value with direct customers first.
