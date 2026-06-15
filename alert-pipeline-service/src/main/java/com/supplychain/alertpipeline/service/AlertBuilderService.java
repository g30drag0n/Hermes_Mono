package com.supplychain.alertpipeline.service;

import com.supplychain.alertpipeline.model.Alert;
import com.supplychain.alertpipeline.model.EnrichedEvent;
import com.supplychain.alertpipeline.model.ProductBundleMatch;
import com.supplychain.alertpipeline.model.SkuMatch;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AlertBuilderService {

    public Alert build(String storeId,
                       List<SkuMatch> skuMatches,
                       List<ProductBundleMatch> bundleMatches,
                       EnrichedEvent event) {

        Alert alert = new Alert();
        alert.setStoreId(storeId);
        alert.setAffectedSkus(skuMatches);
        alert.setAffectedBundleDetails(bundleMatches);

        alert.setAffectedSkuIds(
            skuMatches.stream().map(SkuMatch::getSkuId).collect(Collectors.toList())
        );
        alert.setAffectedBundleNames(
            bundleMatches.stream().map(ProductBundleMatch::getBundleName).collect(Collectors.toList())
        );

        alert.setCommodity(event.getCommodity());
        alert.setRegion(event.getRegion());
        alert.setDisruptionType(event.getDisruptionType());
        alert.setHeadline(buildHeadline(event));
        alert.setCreatedAt(Instant.now());

        return alert;
    }

    private String buildHeadline(EnrichedEvent event) {
        return "Supply Chain Alert — " +
               capitalize(event.getCommodity()) + " " +
               event.getDisruptionType() + " in " +
               event.getRegion();
    }

    private String capitalize(String s) {
        if (s == null || s.isEmpty()) return s;
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }
}
