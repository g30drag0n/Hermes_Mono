package com.supplychain.onboarding.service;

import com.supplychain.onboarding.entity.ProductBundleEntity;
import com.supplychain.onboarding.entity.SkuUploadEntity;
import com.supplychain.onboarding.model.*;
import com.supplychain.onboarding.repository.ProductBundleRepository;
import com.supplychain.onboarding.repository.SkuUploadRepository;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStreamReader;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OnboardingService {

    private static final Logger log = LoggerFactory.getLogger(OnboardingService.class);

    @Autowired
    private SkuInferenceService inferenceService;

    @Autowired
    private SkuUploadRepository skuRepo;

    @Autowired
    private ProductBundleRepository bundleRepo;

    // CSV format: sku_id,sku_name,brand,supplier,uom,category
    public ConfirmationResponse processSkuCsv(String storeId, MultipartFile file) throws Exception {
        List<SkuRow> rows = parseSkuCsv(file);

        List<SkuMapping> mappings = new ArrayList<>();
        List<SkuRow> unmatched = new ArrayList<>();

        for (SkuRow row : rows) {
            SkuMapping mapping = inferenceService.infer(row);
            if (mapping.getInferredCommodity() != null) {
                mappings.add(mapping);
            } else {
                unmatched.add(row);
            }
        }

        ConfirmationResponse response = new ConfirmationResponse();
        response.setMappings(mappings);
        response.setUnmatched(unmatched);
        response.setTotalRows(rows.size());
        response.setMatchedRows(mappings.size());

        log.info("SKU CSV for store={}: {} rows total, {} matched to commodity", storeId, rows.size(), mappings.size());
        return response;
    }

    public List<SkuUploadEntity> confirmSkus(String storeId, List<SkuMapping> confirmed) {
        List<SkuUploadEntity> saved = new ArrayList<>();
        for (SkuMapping m : confirmed) {
            SkuUploadEntity entity = new SkuUploadEntity();
            entity.setStoreId(storeId);
            entity.setSkuId(m.getSkuId());
            entity.setSkuName(m.getSkuName());
            entity.setCommodity(m.getInferredCommodity());
            entity.setBrand(m.getBrand());
            entity.setSupplier(m.getSupplier());
            entity.setUom(m.getUom());
            entity.setCategory(m.getCategory());
            saved.add(skuRepo.save(entity));
        }
        log.info("Saved {} SKU mappings for store={}", saved.size(), storeId);
        return saved;
    }

    // CSV format: bundle_id,bundle_name,sku_ids (semicolon-separated)
    public List<ProductBundleEntity> processProductBundleCsv(String storeId, MultipartFile file) throws Exception {
        List<ProductBundleRow> rows = parseProductBundleCsv(file);
        List<ProductBundleEntity> saved = new ArrayList<>();

        for (ProductBundleRow row : rows) {
            ProductBundleEntity entity = new ProductBundleEntity();
            entity.setStoreId(storeId);
            entity.setBundleId(row.getBundleId());
            entity.setBundleName(row.getBundleName());
            entity.setSkuIds(row.getSkuIds());
            saved.add(bundleRepo.save(entity));
        }

        log.info("Saved {} product bundles for store={}", saved.size(), storeId);
        return saved;
    }

    private List<SkuRow> parseSkuCsv(MultipartFile file) throws Exception {
        List<SkuRow> rows = new ArrayList<>();
        try (Reader reader = new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8);
             CSVParser parser = CSVFormat.DEFAULT.builder()
                 .setHeader("sku_id", "sku_name", "brand", "supplier", "uom", "category")
                 .setSkipHeaderRecord(true)
                 .setTrim(true)
                 .build()
                 .parse(reader)) {

            for (CSVRecord record : parser) {
                SkuRow row = new SkuRow();
                row.setSkuId(record.get("sku_id"));
                row.setSkuName(record.get("sku_name"));
                row.setBrand(safeGet(record, "brand"));
                row.setSupplier(safeGet(record, "supplier"));
                row.setUom(safeGet(record, "uom"));
                row.setCategory(safeGet(record, "category"));
                rows.add(row);
            }
        }
        return rows;
    }

    private List<ProductBundleRow> parseProductBundleCsv(MultipartFile file) throws Exception {
        List<ProductBundleRow> rows = new ArrayList<>();
        try (Reader reader = new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8);
             CSVParser parser = CSVFormat.DEFAULT.builder()
                 .setHeader("bundle_id", "bundle_name", "sku_ids")
                 .setSkipHeaderRecord(true)
                 .setTrim(true)
                 .build()
                 .parse(reader)) {

            for (CSVRecord record : parser) {
                ProductBundleRow row = new ProductBundleRow();
                row.setBundleId(record.get("bundle_id"));
                row.setBundleName(record.get("bundle_name"));
                String ids = safeGet(record, "sku_ids");
                if (ids != null && !ids.isBlank()) {
                    row.setSkuIds(
                        Arrays.stream(ids.split(";"))
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .collect(Collectors.toList())
                    );
                } else {
                    row.setSkuIds(new ArrayList<>());
                }
                rows.add(row);
            }
        }
        return rows;
    }

    private String safeGet(CSVRecord record, String column) {
        try {
            return record.get(column);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
