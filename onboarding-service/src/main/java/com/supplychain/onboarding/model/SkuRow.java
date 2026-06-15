package com.supplychain.onboarding.model;

public class SkuRow {

    private String skuId;
    private String skuName;
    private String brand;
    private String supplier;
    private String uom;
    private String category;

    public String getSkuId() { return skuId; }
    public void setSkuId(String skuId) { this.skuId = skuId; }

    public String getSkuName() { return skuName; }
    public void setSkuName(String skuName) { this.skuName = skuName; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public String getSupplier() { return supplier; }
    public void setSupplier(String supplier) { this.supplier = supplier; }

    public String getUom() { return uom; }
    public void setUom(String uom) { this.uom = uom; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
}
