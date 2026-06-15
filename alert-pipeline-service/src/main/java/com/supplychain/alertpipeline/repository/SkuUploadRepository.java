package com.supplychain.alertpipeline.repository;

import com.supplychain.alertpipeline.entity.SkuUploadEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SkuUploadRepository extends JpaRepository<SkuUploadEntity, Long> {

    List<SkuUploadEntity> findByCommodity(String commodity);
}
