# Data Model

## POJOs

### RawArticle
Kafka payload on `raw.news`, `raw.weather`, `raw.supplyChain` topics.
ID is generated at ingestion time — either UUID or SHA-256 hash of URL
(hash preferred for deduplication across poll cycles).

```java
public class RawArticle {
    private String id;           // generated at ingestion
    private String content;      // article body
    private Instant publishedAt;
    private String region;       // geographic region if identifiable
    private String source;       // feed source name
    private String title;        // headline
    private String url;          // original article URL
}
```

### EnrichedEvent
Kafka payload on `enriched.events` topic.
Produced by enrichment service after LLM extraction.

```java
public class EnrichedEvent {
    private String rawArticleId;     // references RawArticle.id
    private String commodity;        // e.g. "romaine lettuce"
    private String region;           // e.g. "Salinas Valley"
    private String disruptionType;   // drought|frost|flood|hurricane|disease|labor|transport
    private Instant enrichedAt;
}
```

### CommodityKeyword
Postgres entity. Hand-seeded canonical commodity list.
Loaded once at startup via @PostConstruct in EnrichmentService.
Injected into LLM prompt to standardize extraction output.

```java
public class CommodityKeyword {
    private Long id;
    private String keyword;      // e.g. "romaine"
    private String commodity;    // e.g. "romaine lettuce"
}
```

### IngredientUpload
Postgres entity. Restaurant-specific ingredient mappings.
Was named SkuUpload in grocery version — same structure, different naming.
Commodity field is inferred by LLM at onboarding, not user-supplied.

```java
public class IngredientUpload {
    private Long id;
    private String restaurantId;
    private String ingredientId;     // internal ID from restaurant's system
    private String ingredientName;   // e.g. "Chopped Romaine 5lb case"
    private String commodity;        // inferred — e.g. "romaine lettuce"
    private String supplier;         // e.g. "Sysco", "US Foods"
    private String uom;              // e.g. "case", "lb", "each"
}
```

### MenuItem
Postgres entity. Maps menu items to their ingredients.
Optional for flat MVP but significantly improves alert quality.
Allows alerts to reference affected menu items rather than just ingredients.

```java
public class MenuItem {
    private Long id;
    private String restaurantId;
    private String menuItemId;
    private String menuItemName;         // e.g. "Caesar Salad"
    private List<String> ingredientIds;  // references IngredientUpload.ingredientId
}
```

### DecisionSuggestion
Transient — not persisted directly. Built by LLM decision engine.
Serialized to JSON and stored in AlertLog.suggestions.

```java
public class DecisionSuggestion {
    private List<String> suggestions;   // 2-3 actionable recommendations
    private Instant generatedAt;
}
```

### Alert
Transient — not persisted directly. Assembled before notification.
Contains full enriched context including decision suggestions.

```java
public class Alert {
    private String restaurantId;
    private List<String> affectedIngredientIds;
    private List<String> affectedMenuItems;      // from MenuItem mapping
    private String headline;
    private String commodity;
    private String region;
    private String disruptionType;
    private DecisionSuggestion suggestions;
    private Instant createdAt;
}
```

### AlertLog
Postgres entity. Persisted after notification sent.
Also published to `alert.log` Kafka topic for future Databricks analytics.

```java
public class AlertLog {
    private Long id;
    private String restaurantId;
    private String ingredientId;
    private String headline;
    private String suggestions;     // serialized JSON
    private Instant sentAt;
}
```

---

## Kafka Schema (JSON Schema Draft-07)

Schema registered in Confluent Schema Registry for `raw.news` topic.
Same schema applies to `raw.weather` and `raw.supplyChain` with appropriate
source values.

```json
{
  "$id": "http://yourcompany.com/schemas/raw-article.schema.json",
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "RawArticle",
  "description": "Raw article ingested from RSS and news feeds.",
  "type": "object",
  "additionalProperties": false,
  "required": ["id", "title", "content", "url", "publishedAt", "source"],
  "properties": {
    "id": {
      "description": "Unique identifier derived from article URL.",
      "type": "string"
    },
    "title": {
      "description": "News headline.",
      "type": "string"
    },
    "content": {
      "description": "Full article body.",
      "type": "string"
    },
    "url": {
      "description": "Original article URL.",
      "type": "string",
      "format": "uri"
    },
    "publishedAt": {
      "description": "Date and time the article was published.",
      "type": "string",
      "format": "date-time"
    },
    "source": {
      "description": "Feed source name.",
      "type": "string"
    },
    "region": {
      "description": "Geographic region referenced in the article, if identifiable.",
      "type": "string"
    }
  }
}
```

---

## Postgres DDL

```sql
CREATE TABLE commodity_keyword (
    id        BIGSERIAL PRIMARY KEY,
    keyword   VARCHAR(100) NOT NULL,
    commodity VARCHAR(100) NOT NULL
);

CREATE TABLE ingredient_upload (
    id              BIGSERIAL PRIMARY KEY,
    restaurant_id   VARCHAR(100) NOT NULL,
    ingredient_id   VARCHAR(100) NOT NULL,
    ingredient_name VARCHAR(255) NOT NULL,
    commodity       VARCHAR(100),
    supplier        VARCHAR(100),
    uom             VARCHAR(50)
);

CREATE TABLE menu_item (
    id             BIGSERIAL PRIMARY KEY,
    restaurant_id  VARCHAR(100) NOT NULL,
    menu_item_id   VARCHAR(100) NOT NULL,
    menu_item_name VARCHAR(255) NOT NULL
);

CREATE TABLE menu_item_ingredients (
    menu_item_id    BIGINT REFERENCES menu_item(id),
    ingredient_id   VARCHAR(100) NOT NULL
);

CREATE TABLE alert_log (
    id            BIGSERIAL PRIMARY KEY,
    restaurant_id VARCHAR(100) NOT NULL,
    ingredient_id VARCHAR(100),
    headline      TEXT,
    suggestions   JSONB,
    sent_at       TIMESTAMP WITH TIME ZONE NOT NULL
);
```

---

## Canonical Seed Data (Produce)

Starting commodity list for restaurant MVP. Covers full produce section.
~40-50 products. Hand-curated before first customer onboarding.

```sql
INSERT INTO commodity_keyword (keyword, commodity) VALUES
-- Leafy greens
('romaine', 'romaine lettuce'),
('romaine lettuce', 'romaine lettuce'),
('iceberg', 'iceberg lettuce'),
('iceberg lettuce', 'iceberg lettuce'),
('spinach', 'spinach'),
('baby spinach', 'spinach'),
('arugula', 'arugula'),
('kale', 'kale'),
('mixed greens', 'mixed greens'),
('spring mix', 'mixed greens'),
-- Brassicas
('broccoli', 'broccoli'),
('cauliflower', 'cauliflower'),
('cabbage', 'cabbage'),
('brussels sprouts', 'brussels sprouts'),
-- Nightshades
('tomato', 'tomato'),
('tomatoes', 'tomato'),
('roma tomato', 'tomato'),
('cherry tomato', 'tomato'),
('bell pepper', 'bell pepper'),
('pepper', 'bell pepper'),
('eggplant', 'eggplant'),
-- Alliums
('onion', 'onion'),
('garlic', 'garlic'),
('leek', 'leek'),
-- Root vegetables
('carrot', 'carrot'),
('potato', 'potato'),
('sweet potato', 'sweet potato'),
('beet', 'beet'),
-- Cucurbits
('cucumber', 'cucumber'),
('zucchini', 'zucchini'),
('squash', 'squash'),
-- Citrus
('lemon', 'lemon'),
('lime', 'lime'),
('orange', 'orange'),
('grapefruit', 'grapefruit'),
-- Stone fruits
('avocado', 'avocado'),
('avocados', 'avocado'),
('peach', 'peach'),
('plum', 'plum'),
-- Berries
('strawberry', 'strawberry'),
('strawberries', 'strawberry'),
('blueberry', 'blueberry'),
('blueberries', 'blueberry'),
('raspberry', 'raspberry'),
-- Tropical
('banana', 'banana'),
('mango', 'mango'),
('pineapple', 'pineapple');
```

---

## Full Architecture Schema (Future)

When graduating to the full architecture, these tables replace/extend the flat MVP:

```sql
-- Replaces commodity_keyword
CREATE TABLE canonical_product (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    category        VARCHAR(100),
    subcategory     VARCHAR(100),
    scientific_name VARCHAR(100),
    storage_profile TEXT,
    perishable_score DECIMAL(3,2)   -- 0.0 to 1.0
);

-- New — alias resolution layer
CREATE TABLE external_alias (
    id                   BIGSERIAL PRIMARY KEY,
    canonical_product_id BIGINT REFERENCES canonical_product(id),
    alias                VARCHAR(200) NOT NULL,
    source               VARCHAR(100),  -- e.g. "noaa", "usda", "news"
    confidence           DECIMAL(3,2)
);

-- New — regional/seasonal context
CREATE TABLE canonical_product_region (
    id                   BIGSERIAL PRIMARY KEY,
    canonical_product_id BIGINT REFERENCES canonical_product(id),
    region               VARCHAR(100),
    season_start         INTEGER,  -- month 1-12
    season_end           INTEGER,
    primary_growing      BOOLEAN DEFAULT false,
    typical_yield        VARCHAR(100)
);
```
