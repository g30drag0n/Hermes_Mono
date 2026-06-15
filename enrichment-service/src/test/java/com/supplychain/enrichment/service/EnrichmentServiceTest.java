package com.supplychain.enrichment.service;

import com.supplychain.enrichment.client.LlmClient;
import com.supplychain.enrichment.model.EnrichedEvent;
import com.supplychain.enrichment.model.RawArticle;
import com.supplychain.enrichment.producer.EnrichedEventProducer;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;

import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EnrichmentServiceTest {

    @Mock
    private LlmClient llmClient;

    @Mock
    private EnrichedEventProducer producer;

    @InjectMocks
    private EnrichmentService enrichmentService;

    @Test
    void shouldPublishWhenExtractionIsComplete() {
        RawArticle article = RawArticle.builder()
                .id("article-1")
                .headline("Drought hits Salinas Valley romaine crops")
                .body("A severe drought is affecting romaine lettuce production...")
                .build();

        EnrichedEvent event = EnrichedEvent.builder()
                .rawArticleId("article-1")
                .commodity("romaine lettuce")
                .region("Salinas Valley")
                .disruptionType("drought")
                .enrichedAt(Instant.now())
                .build();

        when(llmClient.extract(article, "raw.news")).thenReturn(event);

        enrichmentService.enrich(article, "raw.news");

        verify(producer, times(1)).publish(event);
    }

    @Test
    void shouldSkipWhenCommodityIsNull() {
        RawArticle article = RawArticle.builder()
                .id("article-2")
                .headline("General market update")
                .body("Markets were mixed today...")
                .build();

        EnrichedEvent event = EnrichedEvent.builder()
                .rawArticleId("article-2")
                .commodity(null)
                .region("US")
                .disruptionType("drought")
                .enrichedAt(Instant.now())
                .build();

        when(llmClient.extract(article, "raw.news")).thenReturn(event);

        enrichmentService.enrich(article, "raw.news");

        verify(producer, never()).publish(any());
    }

    @Test
    void shouldSkipWhenDisruptionTypeIsNull() {
        RawArticle article = RawArticle.builder()
                .id("article-3")
                .headline("Avocado prices update")
                .body("Avocado prices remain steady...")
                .build();

        EnrichedEvent event = EnrichedEvent.builder()
                .rawArticleId("article-3")
                .commodity("avocado")
                .region("Mexico")
                .disruptionType(null)
                .enrichedAt(Instant.now())
                .build();

        when(llmClient.extract(article, "raw.news")).thenReturn(event);

        enrichmentService.enrich(article, "raw.news");

        verify(producer, never()).publish(any());
    }

    @Test
    void shouldSkipWhenLlmThrowsException() {
        RawArticle article = RawArticle.builder()
                .id("article-4")
                .headline("Some article")
                .body("Some body...")
                .build();

        when(llmClient.extract(article, "raw.news"))
                .thenThrow(new RuntimeException("LLM unavailable"));

        enrichmentService.enrich(article, "raw.news");

        verify(producer, never()).publish(any());
    }
}
