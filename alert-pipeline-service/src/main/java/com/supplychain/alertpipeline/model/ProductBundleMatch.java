package com.supplychain.alertpipeline.model;

import java.util.List;

public class ProductBundleMatch {

    private String bundleId;
    private String bundleName;
    private List<String> affectedSkuIds;

    public ProductBundleMatch() {}

    public ProductBundleMatch(String bundleId, String bundleName, List<String> affectedSkuIds) {
        this.bundleId = bundleId;
        this.bundleName = bundleName;
        this.affectedSkuIds = affectedSkuIds;
    }

    public String getBundleId() { return bundleId; }
    public void setBundleId(String bundleId) { this.bundleId = bundleId; }

    public String getBundleName() { return bundleName; }
    public void setBundleName(String bundleName) { this.bundleName = bundleName; }

    public List<String> getAffectedSkuIds() { return affectedSkuIds; }
    public void setAffectedSkuIds(List<String> affectedSkuIds) { this.affectedSkuIds = affectedSkuIds; }
}
