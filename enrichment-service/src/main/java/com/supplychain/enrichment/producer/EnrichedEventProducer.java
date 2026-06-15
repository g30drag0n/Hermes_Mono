package com.supplychain.enrichment.producer;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.supplychain.enrichment.model.EnrichedEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class EnrichedEventProducer {

    private static final String TOPIC = "enriched.events";

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public EnrichedEventProducer(KafkaTemplate<String, String> kafkaTemplate,
                                 ObjectMapper objectMapper) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    public void publish(EnrichedEvent event) {
        try {
            String payload = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(TOPIC, event.getRawArticleId(), payload);
            log.info("Published enriched event. articleId={} commodity={} region={}",
                    event.getRawArticleId(), event.getCommodity(), event.getRegion());
        } catch (JsonProcessingException e) {
            log.warn("Failed to serialize EnrichedEvent — skipping. articleId={}",
                    event.getRawArticleId());
        }
    }
}
