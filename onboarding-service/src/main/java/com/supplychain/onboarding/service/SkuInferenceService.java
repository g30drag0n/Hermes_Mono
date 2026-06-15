package com.supplychain.onboarding.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.supplychain.onboarding.model.SkuMapping;
import com.supplychain.onboarding.model.SkuRow;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class SkuInferenceService {

    private static final Logger log = LoggerFactory.getLogger(SkuInferenceService.class);

    @Value("${openai.api-key}")
    private String apiKey;

    @Value("${openai.base-url}")
    private String baseUrl;

    @Value("${openai.model}")
    private String model;

    @Autowired
    private CommodityCache commodityCache;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    public SkuMapping infer(SkuRow row) {
        SkuMapping mapping = new SkuMapping();
        mapping.setSkuId(row.getSkuId());
        mapping.setSkuName(row.getSkuName());
        mapping.setBrand(row.getBrand());
        mapping.setSupplier(row.getSupplier());
        mapping.setUom(row.getUom());
        mapping.setCategory(row.getCategory());

        List<String> commodities = commodityCache.getCommodities();
        if (commodities.isEmpty()) {
            log.warn("Commodity cache is empty — cannot infer commodity for SKU: {}", row.getSkuName());
            mapping.setInferredCommodity(null);
            mapping.setConfidence("low");
            return mapping;
        }

        try {
            String instructions =
                "You are a supply chain specialist mapping grocery store SKUs to canonical produce commodities. " +
                "Map the SKU to one of the canonical commodities listed. " +
                "Respond ONLY with a valid JSON object: " +
                "{\"commodity\": \"<matched commodity or null>\", \"confidence\": \"<high|medium|low>\"}";

            String input =
                "Canonical commodities: " + String.join(", ", commodities) + "\n" +
                "SKU name: \"" + row.getSkuName() + "\"" +
                (row.getBrand() != null ? "\nBrand: " + row.getBrand() : "") +
                (row.getCategory() != null ? "\nCategory: " + row.getCategory() : "");

            String raw = callOpenAi(instructions, input);
            String json = stripMarkdown(raw);

            JsonNode node = objectMapper.readTree(json);
            String commodity = node.path("commodity").isNull() ? null : node.path("commodity").asText();
            String confidence = node.path("confidence").asText("low");

            mapping.setInferredCommodity(commodity);
            mapping.setConfidence(confidence);
        } catch (Exception e) {
            log.error("LLM inference failed for SKU={}: {}", row.getSkuName(), e.getMessage());
            mapping.setInferredCommodity(null);
            mapping.setConfidence("low");
        }

        return mapping;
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
