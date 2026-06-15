package com.supplychain.enrichment.repository;

import com.supplychain.enrichment.entity.CommodityKeywordEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommodityKeywordRepository extends JpaRepository<CommodityKeywordEntity, Long> {

    @Query("SELECT DISTINCT e.commodity FROM CommodityKeywordEntity e ORDER BY e.commodity")
    List<String> findDistinctCommodities();
}
