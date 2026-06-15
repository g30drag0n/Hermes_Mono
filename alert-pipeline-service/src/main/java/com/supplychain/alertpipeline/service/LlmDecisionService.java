package com.supplychain.alertpipeline.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.supplychain.alertpipeline.model.Alert;
import com.supplychain.alertpipeline.model.DecisionSuggestion;
import com.supplychain.alertpipeline.model.ProductBundleMatch;
import com.supplychain.alertpipeline.model.SkuMatch;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class LlmDecisionService {

    private static final Logger log = LoggerFactory.getLogger(LlmDecisionService.class);

    @Value("${openai.api-key}")
    private String apiKey;

    @Value("${openai.base-url}")
    private String baseUrl;

    @Value("${openai.model}")
    private String model;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public LlmDecisionService(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    public DecisionSuggestion generateSuggestions(Alert alert) {
        String skuNames = alert.getAffectedSkus().stream()
            .map(SkuMatch::getSkuName)
            .collect(Collectors.joining(", "));

        String bundleNames = alert.getAffectedBundleDetails().isEmpty()
            ? "none"
            : alert.getAffectedBundleDetails().stream()
                .map(ProductBundleMatch::getBundleName)
                .collect(Collectors.joining(", "));

        String instructions =
            "You are a supply chain advisor for grocery store operators. " +
            "Generate exactly 2-3 specific, actionable recommendations for managing a produce disruption. " +
            "Frame each as \"Consider...\" or \"You may want to...\". " +
            "Respond ONLY with a valid JSON array of strings: [\"suggestion 1\", \"suggestion 2\"]";

        String input = "A supply disruption has been detected:\n" +
            "- Commodity: " + alert.getCommodity() + "\n" +
            "- Region: " + alert.getRegion() + "\n" +
            "- Disruption type: " + alert.getDisruptionType() + "\n" +
            "- Affected SKUs: " + skuNames + "\n" +
            "- Affected product bundles: " + bundleNames;

        try {
            String raw = callOpenAi(instructions, input);
            String json = stripMarkdown(raw);
            List<String> suggestions = objectMapper.readValue(json, new TypeReference<>() {});
            return new DecisionSuggestion(suggestions, Instant.now());
        } catch (Exception e) {
            log.error("LLM suggestion generation failed for store={}: {}", alert.getStoreId(), e.getMessage());
            return new DecisionSuggestion(Collections.emptyList(), Instant.now());
        }
    }

    private String callOpenAi(String instructions, String input) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", model);
        body.put("instructions", instructions);
        body.put("input", input);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        ResponseEntity<JsonNode> response = restTemplate.exchange(
            baseUrl + "/responses",
            HttpMethod.POST,
            new HttpEntity<>(body, headers),
            JsonNode.class
        );

        return response.getBody()
            .path("output").get(0)
            .path("content").get(0)
            .path("text").asText();
    }

    private String stripMarkdown(String raw) {
        String stripped = raw.trim();
        if (stripped.startsWith("```")) {
            stripped = stripped.replaceAll("^```[a-z]*\\n?", "").replaceAll("```$", "").trim();
        }
        return stripped;
    }
}
