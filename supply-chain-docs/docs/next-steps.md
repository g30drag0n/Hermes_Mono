# Next Steps

## Build Order

```
1. IngredientMatcherService     ← next immediate step
2. AlertBuilderService
3. LlmDecisionService
4. NotificationService
5. OnboardingService (CSV upload + commodity inference)
6. Admin endpoints
```

---

## 1. IngredientMatcherService

**Consumes:** `enriched.events`
**Produces:** Matched ingredient list (in-memory, passed to AlertBuilderService)
**Reads:** `ingredient_upload` table, `menu_item` table

### Responsibility
Join enriched event commodity to restaurant ingredients. For each enriched event:
1. Query `ingredient_upload` where `commodity = event.commodity`
2. For each matched ingredient, find associated menu items from `menu_item` table
3. Pass matched ingredients + menu items to AlertBuilderService

### New POJOs needed

```java
public class IngredientMatch {
    private String restaurantId;
    private String ingredientId;
    private String ingredientName;
    private String commodity;
    private EnrichedEvent sourceEvent;
}

public class MenuItemMatch {
    private String menuItemId;
    private String menuItemName;
    private List<String> affectedIngredientIds;
}
```

### Key Questions to Resolve
- Should matcher query ALL restaurants or be restaurant-scoped?
  Recommend: query all restaurants, group results by restaurantId,
  emit one alert per affected restaurant.
- How to handle commodity that matches ingredients across multiple restaurants?
  Each restaurant gets their own alert.

---

## 2. AlertBuilderService

**Consumes:** Output from IngredientMatcherService
**Produces:** `Alert` object passed to LlmDecisionService

### Responsibility
Assemble `Alert` from matched ingredients, menu items, and enriched event data.

```java
public class Alert {
    private String restaurantId;
    private List<String> affectedIngredientIds;
    private List<String> affectedMenuItems;      // from menu_item mapping
    private String headline;
    private String commodity;
    private String region;
    private String disruptionType;
    private DecisionSuggestion suggestions;      // populated by LlmDecisionService
    private Instant createdAt;
}
```

---

## 3. LlmDecisionService

**Consumes:** `Alert` object
**Produces:** `DecisionSuggestion` appended to `Alert`

### Responsibility
Generate 2-3 actionable decision suggestions grounded in structured alert data.
Use "you may want to consider" framing — recommendations not directives.

### Prompt Template

```
You are a supply chain advisor for restaurant operators.

A supply disruption has been detected:
- Commodity: {commodity}
- Region: {region}
- Disruption type: {disruptionType}
- Affected ingredients: {ingredientNames}
- Affected menu items: {menuItemNames}

Generate exactly 2-3 specific, actionable recommendations for this restaurant operator.
Frame each as "Consider..." or "You may want to...".
Respond ONLY with a valid JSON array of strings, no preamble or markdown:
["suggestion 1", "suggestion 2", "suggestion 3"]
```

### New POJO

```java
public class DecisionSuggestion {
    private List<String> suggestions;
    private Instant generatedAt;
}
```

---

## 4. NotificationService

**Consumes:** `Alert` with populated `DecisionSuggestion`
**Produces:** Email/Slack/webhook notification + `AlertLog` Postgres record + `alert.log` Kafka message

### Responsibility
- Fire notification via configured channel (email, Slack, webhook)
- Persist `AlertLog` to Postgres
- Publish to `alert.log` Kafka topic for future Databricks analytics

### Notification format

```
Subject: Supply Chain Alert — {commodity} {disruptionType} in {region}

{headline}

Affected ingredients:
- {ingredientName 1}
- {ingredientName 2}

Affected menu items:
- {menuItemName 1} ({affectedIngredientNames})
- {menuItemName 2} ({affectedIngredientNames})

Recommendations:
1. {suggestion 1}
2. {suggestion 2}
3. {suggestion 3}
```

### New POJO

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

## 5. OnboardingService

**Trigger:** REST endpoint (CSV upload)
**Reads:** `commodity_keyword` table
**Writes:** `ingredient_upload`, `menu_item` tables

### Responsibility
Handle restaurant onboarding:
1. Accept CSV upload (ingredientId, ingredientName columns minimum)
2. For each row, call LLM to infer commodity from ingredientName
3. Return confirmation payload showing inferred mappings
4. Accept user corrections
5. Persist confirmed mappings to `ingredient_upload`
6. Accept optional menu item CSV and persist to `menu_item`

### CSV Format (minimum)

```
ingredient_id,ingredient_name,supplier,uom
1001,Chopped Romaine 5lb case,Sysco,case
1002,Hass Avocado 48ct,US Foods,case
1003,Strawberries 8lb flat,Sysco,flat
```

### Confirmation Response

```json
{
  "mappings": [
    {
      "ingredientId": "1001",
      "ingredientName": "Chopped Romaine 5lb case",
      "inferredCommodity": "romaine lettuce",
      "confidence": "high"
    },
    {
      "ingredientId": "1002",
      "ingredientName": "Hass Avocado 48ct",
      "inferredCommodity": "avocado",
      "confidence": "high"
    }
  ],
  "unmatched": [],
  "totalRows": 2,
  "matchedRows": 2
}
```

---

## 6. Admin Endpoints

Minimal admin API needed for MVP operations:

```
POST /admin/cache/evict          — reload commodity list without restart
GET  /admin/commodities          — list loaded commodity keywords
POST /admin/restaurants          — create restaurant record
GET  /admin/restaurants/{id}     — get restaurant + ingredient count
GET  /admin/alerts/{restaurantId} — get alert history for restaurant
```

---

## Kafka Consumer Configuration

Add to `application.yml` to prevent LLM rate limit issues:

```yaml
spring:
  kafka:
    consumer:
      max-poll-records: 5          # process 5 articles per poll
      fetch-min-size: 1
    listener:
      poll-timeout: 3000           # wait up to 3s per poll
```

---

## Future Architecture Triggers

Watch for these signals that it's time to graduate from flat MVP:

| Signal | Action |
|--------|--------|
| Commodity matching fails frequently | Add `external_alias` table |
| Multiple regions for same commodity needed | Add `canonical_product_region` |
| Multi-hop relationship queries getting complex | Migrate canonical to Neo4j |
| Token costs becoming significant | Add keyword pre-filter before LLM |
| Alert history analytics needed | Add Databricks integration |
| Multiple service instances needed | Add Redis cache |
| Weather/agriculture signal needed | Add NOAA/USDA ingestion services |
