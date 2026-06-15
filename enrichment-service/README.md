# enrichment-service

LLM enrichment service for the supply chain intelligence MVP.

Consumes raw articles from Kafka topics `raw.news`, `raw.weather`, and `raw.supplyChain`,
extracts commodity, region, and disruption type via the Anthropic API, and publishes
structured `EnrichedEvent` messages to `enriched.events`.

## Prerequisites

- Java 17+
- Maven 3.8+
- Confluent Cloud cluster with topics: `raw.news`, `raw.weather`, `raw.supplyChain`, `enriched.events`
- Anthropic API key

## Configuration

Set the following environment variables before running:

| Variable                    | Description                          |
|-----------------------------|--------------------------------------|
| `ANTHROPIC_API_KEY`         | Anthropic API key                    |
| `CONFLUENT_BOOTSTRAP_SERVERS` | Confluent bootstrap server URL     |
| `CONFLUENT_API_KEY`         | Confluent Cloud API key              |
| `CONFLUENT_API_SECRET`      | Confluent Cloud API secret           |

## Running locally

```bash
export ANTHROPIC_API_KEY=your-key
export CONFLUENT_BOOTSTRAP_SERVERS=pkc-xxxxx.region.azure.confluent.cloud:9092
export CONFLUENT_API_KEY=your-confluent-key
export CONFLUENT_API_SECRET=your-confluent-secret

mvn spring-boot:run
```

## Building

```bash
mvn clean package
```

## Deploying to Azure App Service

```bash
mvn clean package

az webapp deploy \
  --name your-app \
  --resource-group your-rg \
  --src-path target/enrichment-service-0.0.1-SNAPSHOT.jar

az webapp config appsettings set \
  --name your-app \
  --resource-group your-rg \
  --settings \
    ANTHROPIC_API_KEY=your-key \
    CONFLUENT_BOOTSTRAP_SERVERS=pkc-xxxxx.region.azure.confluent.cloud:9092 \
    CONFLUENT_API_KEY=your-confluent-key \
    CONFLUENT_API_SECRET=your-confluent-secret

az webapp config set \
  --name your-app \
  --resource-group your-rg \
  --always-on true \
  --java-version 17 \
  --java-container JAVA \
  --java-container-version SE
```

## Project structure

```
src/main/java/com/supplychain/enrichment/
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
