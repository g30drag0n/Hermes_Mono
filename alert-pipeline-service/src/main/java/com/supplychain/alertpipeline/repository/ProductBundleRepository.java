package com.supplychain.alertpipeline.repository;

import com.supplychain.alertpipeline.entity.ProductBundleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductBundleRepository extends JpaRepository<ProductBundleEntity, Long> {

    @Query("SELECT DISTINCT b FROM ProductBundleEntity b JOIN b.skuIds s " +
           "WHERE b.storeId = :storeId AND s IN :skuIds")
    List<ProductBundleEntity> findByStoreIdAndSkuIdsIn(
        @Param("storeId") String storeId,
        @Param("skuIds") List<String> skuIds
    );
}
