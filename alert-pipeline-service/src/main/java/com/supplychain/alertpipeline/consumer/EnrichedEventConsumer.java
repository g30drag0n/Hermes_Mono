package com.supplychain.alertpipeline.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.supplychain.alertpipeline.model.Alert;
import com.supplychain.alertpipeline.model.DecisionSuggestion;
import com.supplychain.alertpipeline.model.EnrichedEvent;
import com.supplychain.alertpipeline.model.ProductBundleMatch;
import com.supplychain.alertpipeline.model.SkuMatch;
import com.supplychain.alertpipeline.service.AlertBuilderService;
import com.supplychain.alertpipeline.service.LlmDecisionService;
import com.supplychain.alertpipeline.service.NotificationService;
import com.supplychain.alertpipeline.service.SkuMatcherService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class EnrichedEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(EnrichedEventConsumer.class);

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private SkuMatcherService skuMatcherService;

    @Autowired
    private AlertBuilderService alertBuilderService;

    @Autowired
    private LlmDecisionService llmDecisionService;

    @Autowired
    private NotificationService notificationService;

    @KafkaListener(
        topics = "${kafka.topics.enriched-events}",
        groupId = "alert-pipeline-group",
        containerFactory = "kafkaListenerContainerFactory"
    )
    public void consume(String message) {
        EnrichedEvent event;
        try {
            event = objectMapper.readValue(message, EnrichedEvent.class);
        } catch (Exception e) {
            log.error("Failed to deserialize EnrichedEvent, skipping: {}", e.getMessage());
            return;
        }

        if (event.getCommodity() == null || event.getDisruptionType() == null) {
            log.debug("Skipping event with null commodity or disruptionType for rawArticleId={}", event.getRawArticleId());
            return;
        }

        log.info("Processing enriched event: commodity={}, region={}, disruption={}",
            event.getCommodity(), event.getRegion(), event.getDisruptionType());

        Map<String, List<SkuMatch>> byStore = skuMatcherService.matchSkus(event);

        if (byStore.isEmpty()) {
            return;
        }

        for (Map.Entry<String, List<SkuMatch>> entry : byStore.entrySet()) {
            String storeId = entry.getKey();
            List<SkuMatch> skuMatches = entry.getValue();

            List<String> skuIds = skuMatches.stream().map(SkuMatch::getSkuId).toList();

            List<ProductBundleMatch> bundleMatches = skuMatcherService.findProductBundles(storeId, skuIds);

            Alert alert = alertBuilderService.build(storeId, skuMatches, bundleMatches, event);

            DecisionSuggestion suggestions = llmDecisionService.generateSuggestions(alert);
            alert.setSuggestions(suggestions);

            notificationService.notify(alert);
        }
    }
}
