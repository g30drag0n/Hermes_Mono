package com.supplychain.alertpipeline.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.supplychain.alertpipeline.entity.AlertLogEntity;
import com.supplychain.alertpipeline.entity.StoreEntity;
import com.supplychain.alertpipeline.model.Alert;
import com.supplychain.alertpipeline.model.AlertLog;
import com.supplychain.alertpipeline.model.ProductBundleMatch;
import com.supplychain.alertpipeline.model.SkuMatch;
import com.supplychain.alertpipeline.producer.AlertLogProducer;
import com.supplychain.alertpipeline.repository.AlertLogRepository;
import com.supplychain.alertpipeline.repository.StoreRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    @Autowired
    private StoreRepository storeRepo;

    @Autowired
    private AlertLogRepository alertLogRepo;

    @Autowired
    private AlertLogProducer alertLogProducer;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${notification.from-email}")
    private String fromEmail;

    public void notify(Alert alert) {
        Optional<StoreEntity> store = storeRepo.findByStoreId(alert.getStoreId());

        String toEmail = store.map(StoreEntity::getNotificationEmail).orElse(null);
        String slackWebhookUrl = store.map(StoreEntity::getSlackWebhookUrl).orElse(null);

        String body = buildNotificationBody(alert);

        if (toEmail != null && !toEmail.isBlank() && mailSender != null) {
            sendEmail(toEmail, alert.getHeadline(), body);
        }

        if (slackWebhookUrl != null && !slackWebhookUrl.isBlank()) {
            sendSlack(slackWebhookUrl, alert.getHeadline(), body);
        }

        if (toEmail == null && slackWebhookUrl == null) {
            log.warn("No notification channel configured for store={}. Alert: {}",
                alert.getStoreId(), alert.getHeadline());
        }

        persistAlertLog(alert);
        publishAlertLog(alert);
    }

    private String buildNotificationBody(Alert alert) {
        StringBuilder sb = new StringBuilder();
        sb.append(alert.getHeadline()).append("\n\n");

        sb.append("Affected SKUs:\n");
        for (SkuMatch s : alert.getAffectedSkus()) {
            sb.append("- ").append(s.getSkuName()).append(" (SKU ").append(s.getSkuId()).append(")\n");
        }

        if (!alert.getAffectedBundleDetails().isEmpty()) {
            sb.append("\nAffected product bundles:\n");
            for (ProductBundleMatch b : alert.getAffectedBundleDetails()) {
                List<String> skuNames = alert.getAffectedSkus().stream()
                    .filter(s -> b.getAffectedSkuIds().contains(s.getSkuId()))
                    .map(SkuMatch::getSkuName)
                    .collect(Collectors.toList());
                sb.append("- ").append(b.getBundleName())
                  .append(" (").append(String.join(", ", skuNames)).append(")\n");
            }
        }

        if (alert.getSuggestions() != null && !alert.getSuggestions().getSuggestions().isEmpty()) {
            sb.append("\nRecommendations:\n");
            List<String> suggestions = alert.getSuggestions().getSuggestions();
            for (int i = 0; i < suggestions.size(); i++) {
                sb.append(i + 1).append(". ").append(suggestions.get(i)).append("\n");
            }
        }

        return sb.toString();
    }

    private void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email sent to {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }

    private void sendSlack(String webhookUrl, String headline, String body) {
        try {
            Map<String, String> payload = new HashMap<>();
            payload.put("text", "*" + headline + "*\n" + body);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            restTemplate.postForEntity(webhookUrl, new HttpEntity<>(payload, headers), String.class);
            log.info("Slack notification sent to webhook");
        } catch (Exception e) {
            log.error("Failed to send Slack notification: {}", e.getMessage());
        }
    }

    private void persistAlertLog(Alert alert) {
        try {
            AlertLogEntity entity = new AlertLogEntity();
            entity.setStoreId(alert.getStoreId());
            entity.setSkuId(
                alert.getAffectedSkuIds().isEmpty() ? null : alert.getAffectedSkuIds().get(0)
            );
            entity.setHeadline(alert.getHeadline());
            entity.setSentAt(Instant.now());

            if (alert.getSuggestions() != null) {
                entity.setSuggestions(
                    objectMapper.writeValueAsString(alert.getSuggestions().getSuggestions())
                );
            }

            alertLogRepo.save(entity);
        } catch (Exception e) {
            log.error("Failed to persist alert log for store={}: {}", alert.getStoreId(), e.getMessage());
        }
    }

    private void publishAlertLog(Alert alert) {
        try {
            AlertLog alertLog = new AlertLog();
            alertLog.setStoreId(alert.getStoreId());
            alertLog.setSkuId(
                alert.getAffectedSkuIds().isEmpty() ? null : alert.getAffectedSkuIds().get(0)
            );
            alertLog.setHeadline(alert.getHeadline());
            alertLog.setSentAt(Instant.now());
            if (alert.getSuggestions() != null) {
                alertLog.setSuggestions(alert.getSuggestions().getSuggestions());
            }
            alertLogProducer.publish(alertLog);
        } catch (Exception e) {
            log.error("Failed to publish alert log to Kafka: {}", e.getMessage());
        }
    }
}
