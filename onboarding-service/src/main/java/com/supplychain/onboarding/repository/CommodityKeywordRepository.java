package com.supplychain.onboarding.repository;

import com.supplychain.onboarding.entity.CommodityKeywordEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommodityKeywordRepository extends JpaRepository<CommodityKeywordEntity, Long> {

    @Query("SELECT DISTINCT c.commodity FROM CommodityKeywordEntity c ORDER BY c.commodity")
    List<String> findDistinctCommodities();
}
