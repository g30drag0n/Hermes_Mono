package com.supplychain.onboarding.service;

import com.supplychain.onboarding.repository.CommodityKeywordRepository;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
public class CommodityCache {

    private static final Logger log = LoggerFactory.getLogger(CommodityCache.class);

    @Autowired
    private CommodityKeywordRepository commodityKeywordRepo;

    private volatile List<String> commodities = Collections.emptyList();

    @PostConstruct
    public void load() {
        reload();
    }

    public void reload() {
        List<String> loaded = commodityKeywordRepo.findDistinctCommodities();
        commodities = Collections.unmodifiableList(loaded);
        log.info("Loaded {} commodities into cache", commodities.size());
    }

    public List<String> getCommodities() {
        return commodities;
    }
}
