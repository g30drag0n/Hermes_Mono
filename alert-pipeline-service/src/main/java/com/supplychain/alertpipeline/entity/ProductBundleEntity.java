package com.supplychain.alertpipeline.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "product_bundle")
public class ProductBundleEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "store_id", nullable = false)
    private String storeId;

    @Column(name = "bundle_id", nullable = false)
    private String bundleId;

    @Column(name = "bundle_name", nullable = false)
    private String bundleName;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "bundle_skus",
        joinColumns = @JoinColumn(name = "bundle_id")
    )
    @Column(name = "sku_id")
    private List<String> skuIds = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getStoreId() { return storeId; }
    public void setStoreId(String storeId) { this.storeId = storeId; }

    public String getBundleId() { return bundleId; }
    public void setBundleId(String bundleId) { this.bundleId = bundleId; }

    public String getBundleName() { return bundleName; }
    public void setBundleName(String bundleName) { this.bundleName = bundleName; }

    public List<String> getSkuIds() { return skuIds; }
    public void setSkuIds(List<String> skuIds) { this.skuIds = skuIds; }
}
