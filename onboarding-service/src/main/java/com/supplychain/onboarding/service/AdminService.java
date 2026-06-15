package com.supplychain.onboarding.service;

import com.supplychain.onboarding.entity.AlertLogEntity;
import com.supplychain.onboarding.entity.StoreEntity;
import com.supplychain.onboarding.model.StoreRequest;
import com.supplychain.onboarding.repository.AlertLogRepository;
import com.supplychain.onboarding.repository.SkuUploadRepository;
import com.supplychain.onboarding.repository.StoreRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AdminService {

    private static final Logger log = LoggerFactory.getLogger(AdminService.class);

    @Autowired
    private StoreRepository storeRepo;

    @Autowired
    private SkuUploadRepository skuRepo;

    @Autowired
    private AlertLogRepository alertLogRepo;

    @Autowired
    private CommodityCache commodityCache;

    public StoreEntity createStore(StoreRequest request) {
        StoreEntity entity = new StoreEntity();
        entity.setStoreId(request.getStoreId());
        entity.setName(request.getName());
        entity.setNotificationEmail(request.getNotificationEmail());
        entity.setSlackWebhookUrl(request.getSlackWebhookUrl());
        entity.setCreatedAt(Instant.now());
        StoreEntity saved = storeRepo.save(entity);
        log.info("Created store={}", saved.getStoreId());
        return saved;
    }

    public Map<String, Object> getStore(String storeId) {
        Optional<StoreEntity> opt = storeRepo.findByStoreId(storeId);
        if (opt.isEmpty()) {
            return null;
        }
        StoreEntity s = opt.get();
        long skuCount = skuRepo.countByStoreId(storeId);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("storeId", s.getStoreId());
        result.put("name", s.getName());
        result.put("notificationEmail", s.getNotificationEmail());
        result.put("skuCount", skuCount);
        result.put("createdAt", s.getCreatedAt());
        return result;
    }

    public List<AlertLogEntity> getAlertHistory(String storeId) {
        return alertLogRepo.findByStoreIdOrderBySentAtDesc(storeId);
    }

    public void evictCommodityCache() {
        commodityCache.reload();
        log.info("Commodity cache evicted and reloaded");
    }

    public List<String> getCommodities() {
        return commodityCache.getCommodities();
    }
}
