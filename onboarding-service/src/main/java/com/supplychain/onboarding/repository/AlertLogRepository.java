package com.supplychain.onboarding.repository;

import com.supplychain.onboarding.entity.AlertLogEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AlertLogRepository extends JpaRepository<AlertLogEntity, Long> {

    List<AlertLogEntity> findByStoreIdOrderBySentAtDesc(String storeId);
}
