package com.supplychain.onboarding.repository;

import com.supplychain.onboarding.entity.SkuUploadEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SkuUploadRepository extends JpaRepository<SkuUploadEntity, Long> {

    List<SkuUploadEntity> findByStoreId(String storeId);

    long countByStoreId(String storeId);
}
