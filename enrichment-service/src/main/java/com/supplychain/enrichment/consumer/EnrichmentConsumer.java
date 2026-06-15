package com.supplychain.enrichment.consumer;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.supplychain.enrichment.model.RawArticle;
import com.supplychain.enrichment.service.EnrichmentService;
import lombok.extern.slf4j.Slf4j;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class EnrichmentConsumer {

    private final EnrichmentService enrichmentService;
    private final ObjectMapper objectMapper;

    public EnrichmentConsumer(EnrichmentService enrichmentService,
                              ObjectMapper objectMapper) {
        this.enrichmentService = enrichmentService;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(
            topics = {"raw.news", "raw.weather", "raw.supplyChain"},
            groupId = "${spring.kafka.consumer.group-id}",
            containerFactory = "kafkaListenerContainerFactory"
    )
    public void consume(ConsumerRecord<String, String> record) {
        String topic = record.topic();
        String payload = record.value();

        log.debug("Received message from topic={} partition={} offset={}",
                topic, record.partition(), record.offset());

        try {
            RawArticle article = objectMapper.readValue(payload, RawArticle.class);
            enrichmentService.enrich(article, topic);
        } catch (JsonProcessingException e) {
            log.warn("Failed to deserialize message from topic={} — skipping. Error: {}",
                    topic, e.getMessage());
        }
    }
}
