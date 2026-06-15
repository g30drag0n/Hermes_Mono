package com.supplychain.alertpipeline.model;

public class SkuMatch {

    private String storeId;
    private String skuId;
    private String skuName;
    private String commodity;
    private EnrichedEvent sourceEvent;

    public SkuMatch() {}

    public SkuMatch(String storeId, String skuId, String skuName,
                    String commodity, EnrichedEvent sourceEvent) {
        this.storeId = storeId;
        this.skuId = skuId;
        this.skuName = skuName;
        this.commodity = commodity;
        this.sourceEvent = sourceEvent;
    }

    public String getStoreId() { return storeId; }
    public void setStoreId(String storeId) { this.storeId = storeId; }

    public String getSkuId() { return skuId; }
    public void setSkuId(String skuId) { this.skuId = skuId; }

    public String getSkuName() { return skuName; }
    public void setSkuName(String skuName) { this.skuName = skuName; }

    public String getCommodity() { return commodity; }
    public void setCommodity(String commodity) { this.commodity = commodity; }

    public EnrichedEvent getSourceEvent() { return sourceEvent; }
    public void setSourceEvent(EnrichedEvent sourceEvent) { this.sourceEvent = sourceEvent; }
}
