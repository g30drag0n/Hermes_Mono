package com.supplychain.enrichment.client;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.supplychain.enrichment.model.EnrichedEvent;
import com.supplychain.enrichment.model.RawArticle;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Component
@Slf4j
public class LlmClient {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${openai.api.url:https://api.openai.com/v1/responses}")
    private String apiUrl;

    @Value("${openai.api.key}")
    private String apiKey;

    @Value("${openai.model:gpt-4o-mini}")
    private String model;

    public LlmClient(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    public EnrichedEvent extract(RawArticle article, String sourceTopic, List<String> commodities) {
        String prompt = buildPrompt(article, sourceTopic, commodities);

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Bearer " + apiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
                "model", model,
                "instructions", "You are a supply chain analyst. " +
                        "Always respond with valid JSON only, " +
                        "no preamble or markdown.",
                "input", prompt
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        Map<String, Object> response = restTemplate.postForObject(
                apiUrl, request, Map.class);

        return parseResponse(response, article);
    }

    private String buildPrompt(RawArticle article, String sourceTopic, List<String> commodities) {
        String commodityConstraint = commodities.isEmpty()
                ? "any specific produce commodity, or null if not applicable"
                : "one of the following commodities ONLY, or null if none apply:\n" +
                  String.join(", ", commodities);

        return """
                Extract structured data from the following %s article.

                You MUST set "commodity" to %s

                Respond ONLY with a valid JSON object:
                {
                  "commodity": "<commodity from the list above or null>",
                  "region": "<growing region or null>",
                  "disruption_type": "<drought|frost|flood|hurricane|disease|labor|transport|null>"
                }

                Article headline: %s
                Article body: %s
                """.formatted(
                topicLabel(sourceTopic),
                commodityConstraint,
                article.getTitle(),
                truncate(article.getContent(), 1500)
        );
    }

    @SuppressWarnings("unchecked")
    private EnrichedEvent parseResponse(Map<String, Object> response, RawArticle article) {
        try {
            List<Map<String, Object>> output =
                    (List<Map<String, Object>>) response.get("output");
            List<Map<String, Object>> content =
                    (List<Map<String, Object>>) output.get(0).get("content");
            String text = (String) content.get(0).get("text");

            log.debug("Raw LLM response for articleId={}: {}", article.getId(), text);

            String cleaned = text
                    .replace("```json", "")
                    .replace("```", "")
                    .trim();

            Map<String, Object> extracted = objectMapper.readValue(cleaned, Map.class);

            return EnrichedEvent.builder()
                    .rawArticleId(article.getId())
                    .commodity((String) extracted.get("commodity"))
                    .region((String) extracted.get("region"))
                    .disruptionType((String) extracted.get("disruption_type"))
                    .enrichedAt(Instant.now())
                    .build();

        } catch (Exception e) {
            throw new RuntimeException("Failed to parse LLM response", e);
        }
    }

    private String topicLabel(String topic) {
        return switch (topic) {
            case "raw.news"        -> "news";
            case "raw.weather"     -> "weather";
            case "raw.supplyChain" -> "supply chain";
            default                -> "general";
        };
    }

    private String truncate(String text, int maxChars) {
        if (text == null) return "";
        return text.length() > maxChars
                ? text.substring(0, maxChars) + "..."
                : text;
    }
}
