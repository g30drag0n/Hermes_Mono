package com.supplychain.alertpipeline.model;

import java.time.Instant;
import java.util.List;

public class Alert {

    private String storeId;
    private List<String> affectedSkuIds;
    private List<String> affectedBundleNames;
    private List<SkuMatch> affectedSkus;
    private List<ProductBundleMatch> affectedBundleDetails;
    private String headline;
    private String commodity;
    private String region;
    private String disruptionType;
    private DecisionSuggestion suggestions;
    private Instant createdAt;

    public String getStoreId() { return storeId; }
    public void setStoreId(String storeId) { this.storeId = storeId; }

    public List<String> getAffectedSkuIds() { return affectedSkuIds; }
    public void setAffectedSkuIds(List<String> affectedSkuIds) { this.affectedSkuIds = affectedSkuIds; }

    public List<String> getAffectedBundleNames() { return affectedBundleNames; }
    public void setAffectedBundleNames(List<String> affectedBundleNames) { this.affectedBundleNames = affectedBundleNames; }

    public List<SkuMatch> getAffectedSkus() { return affectedSkus; }
    public void setAffectedSkus(List<SkuMatch> affectedSkus) { this.affectedSkus = affectedSkus; }

    public List<ProductBundleMatch> getAffectedBundleDetails() { return affectedBundleDetails; }
    public void setAffectedBundleDetails(List<ProductBundleMatch> affectedBundleDetails) {
        this.affectedBundleDetails = affectedBundleDetails;
    }

    public String getHeadline() { return headline; }
    public void setHeadline(String headline) { this.headline = headline; }

    public String getCommodity() { return commodity; }
    public void setCommodity(String commodity) { this.commodity = commodity; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getDisruptionType() { return disruptionType; }
    public void setDisruptionType(String disruptionType) { this.disruptionType = disruptionType; }

    public DecisionSuggestion getSuggestions() { return suggestions; }
    public void setSuggestions(DecisionSuggestion suggestions) { this.suggestions = suggestions; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
