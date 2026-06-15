package com.supplychain.enrichment.service;

import com.supplychain.enrichment.repository.CommodityKeywordRepository;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
@Slf4j
public class CommodityCache {

    private final CommodityKeywordRepository repository;
    private List<String> commodities = Collections.emptyList();

    public CommodityCache(CommodityKeywordRepository repository) {
        this.repository = repository;
    }

    @PostConstruct
    public void load() {
        commodities = repository.findDistinctCommodities();
        log.info("Loaded {} canonical commodities from database", commodities.size());
        if (commodities.isEmpty()) {
            log.warn("Commodity list is empty — LLM extraction will not be constrained. " +
                     "Seed the commodity_keyword table before processing articles.");
        }
    }

    public List<String> getCommodities() {
        return commodities;
    }
}
