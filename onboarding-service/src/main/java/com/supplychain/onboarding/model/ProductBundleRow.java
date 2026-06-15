package com.supplychain.onboarding.model;

import java.util.List;

public class ProductBundleRow {

    private String bundleId;
    private String bundleName;
    private List<String> skuIds;

    public String getBundleId() { return bundleId; }
    public void setBundleId(String bundleId) { this.bundleId = bundleId; }

    public String getBundleName() { return bundleName; }
    public void setBundleName(String bundleName) { this.bundleName = bundleName; }

    public List<String> getSkuIds() { return skuIds; }
    public void setSkuIds(List<String> skuIds) { this.skuIds = skuIds; }
}
