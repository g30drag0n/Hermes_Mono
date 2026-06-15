package com.supplychain.onboarding.repository;

import com.supplychain.onboarding.entity.ProductBundleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductBundleRepository extends JpaRepository<ProductBundleEntity, Long> {

    List<ProductBundleEntity> findByStoreId(String storeId);
}
