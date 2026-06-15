package com.supplychain.alertpipeline.service;

import com.supplychain.alertpipeline.entity.ProductBundleEntity;
import com.supplychain.alertpipeline.entity.SkuUploadEntity;
import com.supplychain.alertpipeline.model.EnrichedEvent;
import com.supplychain.alertpipeline.model.ProductBundleMatch;
import com.supplychain.alertpipeline.model.SkuMatch;
import com.supplychain.alertpipeline.repository.ProductBundleRepository;
import com.supplychain.alertpipeline.repository.SkuUploadRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class SkuMatcherService {

    private static final Logger log = LoggerFactory.getLogger(SkuMatcherService.class);

    @Autowired
    private SkuUploadRepository skuRepo;

    @Autowired
    private ProductBundleRepository bundleRepo;

    public Map<String, List<SkuMatch>> matchSkus(EnrichedEvent event) {
        List<SkuUploadEntity> matched = skuRepo.findByCommodity(event.getCommodity());

        if (matched.isEmpty()) {
            log.info("No SKUs matched for commodity={}", event.getCommodity());
            return Collections.emptyMap();
        }

        log.info("Found {} SKU(s) matching commodity={}", matched.size(), event.getCommodity());

        return matched.stream()
            .map(e -> new SkuMatch(
                e.getStoreId(),
                e.getSkuId(),
                e.getSkuName(),
                e.getCommodity(),
                event
            ))
            .collect(Collectors.groupingBy(SkuMatch::getStoreId));
    }

    public List<ProductBundleMatch> findProductBundles(String storeId, List<String> skuIds) {
        return bundleRepo
            .findByStoreIdAndSkuIdsIn(storeId, skuIds)
            .stream()
            .map(b -> new ProductBundleMatch(
                b.getBundleId(),
                b.getBundleName(),
                retainMatched(b.getSkuIds(), skuIds)
            ))
            .collect(Collectors.toList());
    }

    private List<String> retainMatched(List<String> all, List<String> matched) {
        return all.stream().filter(matched::contains).collect(Collectors.toList());
    }
}
