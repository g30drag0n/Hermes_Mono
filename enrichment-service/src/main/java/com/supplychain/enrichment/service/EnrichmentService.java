package com.supplychain.enrichment.service;

import com.supplychain.enrichment.client.LlmClient;
import com.supplychain.enrichment.model.EnrichedEvent;
import com.supplychain.enrichment.model.RawArticle;
import com.supplychain.enrichment.producer.EnrichedEventProducer;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
public class EnrichmentService {

    private final LlmClient llmClient;
    private final EnrichedEventProducer producer;
    private final CommodityCache commodityCache;

    public EnrichmentService(LlmClient llmClient,
                             EnrichedEventProducer producer,
                             CommodityCache commodityCache) {
        this.llmClient = llmClient;
        this.producer = producer;
        this.commodityCache = commodityCache;
    }

    public void enrich(RawArticle article, String sourceTopic) {
        try {
            List<String> commodities = commodityCache.getCommodities();

            EnrichedEvent event = llmClient.extract(article, sourceTopic, commodities);

            log.debug("Extracted event — articleId={} commodity={} disruption={}",
                    article.getId(),
                    event.getCommodity(),
                    event.getDisruptionType());

            if (event.getCommodity() == null || event.getDisruptionType() == null) {
                log.info("Incomplete extraction — skipping. articleId={}", article.getId());
                return;
            }

            producer.publish(event);

        } catch (Exception e) {
            log.warn("LLM enrichment failed — skipping. articleId={} topic={} error={}",
                    article.getId(), sourceTopic, e.getMessage());
        }
    }
}
