package com.supplychain.alertpipeline.model;

import java.time.Instant;

public class EnrichedEvent {

    private String rawArticleId;
    private String commodity;
    private String region;
    private String disruptionType;
    private Instant enrichedAt;

    public String getRawArticleId() { return rawArticleId; }
    public void setRawArticleId(String rawArticleId) { this.rawArticleId = rawArticleId; }

    public String getCommodity() { return commodity; }
    public void setCommodity(String commodity) { this.commodity = commodity; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getDisruptionType() { return disruptionType; }
    public void setDisruptionType(String disruptionType) { this.disruptionType = disruptionType; }

    public Instant getEnrichedAt() { return enrichedAt; }
    public void setEnrichedAt(Instant enrichedAt) { this.enrichedAt = enrichedAt; }
}
