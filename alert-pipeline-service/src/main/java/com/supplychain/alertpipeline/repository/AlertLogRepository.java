package com.supplychain.alertpipeline.repository;

import com.supplychain.alertpipeline.entity.AlertLogEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AlertLogRepository extends JpaRepository<AlertLogEntity, Long> {

    List<AlertLogEntity> findByStoreIdOrderBySentAtDesc(String storeId);
}
