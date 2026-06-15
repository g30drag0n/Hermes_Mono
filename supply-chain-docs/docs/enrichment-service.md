# Enrichment Service

## Overview

Spring Boot service that consumes raw articles from Kafka, calls OpenAI API to extract
commodity/region/disruption type, and publishes enriched events to `enriched.events`.

**Status:** Built and deployed to Azure App Service.

## Package Structure

```
com.supplychain.enrichment/
├── EnrichmentServiceApplication.java
├── client/
│   └── LlmClient.java
├── config/
│   ├── KafkaConsumerConfig.java
│   └── RestTemplateConfig.java
├── consumer/
│   └── EnrichmentConsumer.java
├── model/
│   ├── RawArticle.java
│   └── EnrichedEvent.java
├── producer/
│   └── EnrichedEventProducer.java
└── service/
    └── EnrichmentService.java
```

## Key Implementation Details

### Kafka Consumer
- Listens to `raw.news`, `raw.weather`, `raw.supplyChain` in single `@KafkaListener`
- Topic passed through to `EnrichmentService` and `LlmClient` for context-aware prompting
- JSON deserialization via Jackson `ObjectMapper`
- Deserialize failures logged and skipped

### LLM Client
- OpenAI API `/v1/responses` endpoint
- Model: `gpt-4o-mini`
- Request shape: `{ model, instructions, input }`
- Response parsed via: `output[0].content[0].text`
- Markdown stripping before JSON parse (handles code fence wrapping)
- Body truncated to 1,500 chars to control token costs
- Topic-aware prompt (`topicLabel()` maps topic name to natural language context)

### Enrichment Service
- `CommodityCache` loads canonical commodity list from `commodity_keyword` table via `@PostConstruct`
- Commodity list passed to `LlmClient.extract(article, topic, commodities)` on every call
- Null check on `commodity` AND `disruptionType` before publishing — incomplete extractions are skipped
- Log and skip on both incomplete extractions and exceptions

### Commodity Cache
- `CommodityCache` component loads `DISTINCT commodity` from `commodity_keyword` at startup
- Injected into `EnrichmentService`; passed to `LlmClient` on each extraction
- If table is empty at startup, a warning is logged and the LLM runs unconstrained
- Restart required to pick up table changes (no live reload)

### OpenAI Prompt

```
Extract structured data from the following {topic} article.

You MUST use one of the following commodities if applicable,
or null if none match:
{comma-separated commodity list}

Respond ONLY with a valid JSON object:
{
  "commodity": "<commodity from the list above or null>",
  "region": "<growing region or null>",
  "disruption_type": "<drought|frost|flood|hurricane|disease|labor|transport|null>"
}

Article headline: {title}
Article body: {content — truncated to 1500 chars}
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | OpenAI API key |
| `CONFLUENT_BOOTSTRAP_SERVERS` | Confluent bootstrap URL |
| `CONFLUENT_API_KEY` | Confluent API key |
| `CONFLUENT_API_SECRET` | Confluent API secret |
| `SPRING_DATASOURCE_URL` | Postgres connection string |
| `SPRING_DATASOURCE_USERNAME` | Postgres username |
| `SPRING_DATASOURCE_PASSWORD` | Postgres password |

## Azure Deployment

```bash
mvn clean package

az webapp deploy \
  --name your-app \
  --resource-group your-rg \
  --src-path target/enrichment-service-0.0.1-SNAPSHOT.jar

az webapp config set \
  --name your-app \
  --resource-group your-rg \
  --always-on true \
  --java-version 17 \
  --java-container JAVA \
  --java-container-version SE
```

## Known Issues / Watch Points

- **High skip rate is normal** — most news articles are irrelevant to produce supply chains.
  Expect 70-85% skip rate with broad news feeds. Improve ratio by using agriculture-specific
  feeds (USDA news, Progressive Farmer, AgWeb).

- **OpenAI markdown wrapping** — occasionally wraps JSON in code fences despite instructions.
  Handled by stripping before parse. Monitor logs for `Failed to parse LLM response` errors
  which may indicate response format changes.

- **Commodity list freshness** — loaded once at startup via `@PostConstruct`. If
  `commodity_keyword` table is updated while service is running, restart required to
  pick up changes. Consider adding admin endpoint to reload if this becomes friction.

## What To Build Next

**SkuMatcherService** (implemented in `alert-pipeline-service`) — consumes `enriched.events`,
joins commodity to store SKUs via `sku_upload` table, groups matches by store, and
passes to `AlertBuilderService` → `LlmDecisionService` → `NotificationService`.

See `/docs/next-steps.md` and `/docs/architecture.md` for the full pipeline.
