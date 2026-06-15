package com.supplychain.alertpipeline.producer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.supplychain.alertpipeline.model.AlertLog;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class AlertLogProducer {

    private static final Logger log = LoggerFactory.getLogger(AlertLogProducer.class);

    @Value("${kafka.topics.alert-log}")
    private String alertLogTopic;

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    public void publish(AlertLog alertLog) {
        try {
            String payload = objectMapper.writeValueAsString(alertLog);
            kafkaTemplate.send(alertLogTopic, alertLog.getStoreId(), payload);
            log.info("Published alert log to topic={} for store={}", alertLogTopic, alertLog.getStoreId());
        } catch (Exception e) {
            log.error("Failed to publish alert log: {}", e.getMessage());
        }
    }
}
