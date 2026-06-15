package com.supplychain.enrichment.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class RawArticle {
    private String id;
    private String content;
    private Instant publishedAt;
    private String region;
    private String source;
    private String title;
    private String url;
}
