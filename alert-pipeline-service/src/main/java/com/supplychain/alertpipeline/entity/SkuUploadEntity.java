package com.supplychain.alertpipeline.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "sku_upload")
public class SkuUploadEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "store_id", nullable = false)
    private String storeId;

    @Column(name = "sku_id", nullable = false)
    private String skuId;

    @Column(name = "sku_name", nullable = false)
    private String skuName;

    @Column(name = "commodity")
    private String commodity;

    @Column(name = "brand")
    private String brand;

    @Column(name = "supplier")
    private String supplier;

    @Column(name = "uom")
    private String uom;

    @Column(name = "category")
    private String category;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getStoreId() { return storeId; }
    public void setStoreId(String storeId) { this.storeId = storeId; }

    public String getSkuId() { return skuId; }
    public void setSkuId(String skuId) { this.skuId = skuId; }

    public String getSkuName() { return skuName; }
    public void setSkuName(String skuName) { this.skuName = skuName; }

    public String getCommodity() { return commodity; }
    public void setCommodity(String commodity) { this.commodity = commodity; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public String getSupplier() { return supplier; }
    public void setSupplier(String supplier) { this.supplier = supplier; }

    public String getUom() { return uom; }
    public void setUom(String uom) { this.uom = uom; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
}
