package com.supplychain.onboarding.controller;

import com.supplychain.onboarding.model.ConfirmationResponse;
import com.supplychain.onboarding.model.SkuMapping;
import com.supplychain.onboarding.repository.SkuUploadRepository;
import com.supplychain.onboarding.service.OnboardingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/onboarding/{storeId}")
public class OnboardingController {

    @Autowired
    private OnboardingService onboardingService;

    @Autowired
    private SkuUploadRepository skuUploadRepository;

    @GetMapping("/skus")
    public ResponseEntity<?> listSkus(@PathVariable String storeId) {
        return ResponseEntity.ok(skuUploadRepository.findByStoreId(storeId));
    }

    @PostMapping("/skus")
    public ResponseEntity<?> uploadSkus(
            @PathVariable String storeId,
            @RequestParam("file") MultipartFile file) {
        try {
            ConfirmationResponse response = onboardingService.processSkuCsv(storeId, file);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/skus/confirm")
    public ResponseEntity<?> confirmSkus(
            @PathVariable String storeId,
            @RequestBody List<SkuMapping> confirmedMappings) {
        try {
            onboardingService.confirmSkus(storeId, confirmedMappings);
            return ResponseEntity.ok(Map.of(
                "storeId", storeId,
                "saved", confirmedMappings.size()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/product-bundles")
    public ResponseEntity<?> uploadProductBundles(
            @PathVariable String storeId,
            @RequestParam("file") MultipartFile file) {
        try {
            var saved = onboardingService.processProductBundleCsv(storeId, file);
            return ResponseEntity.ok(Map.of(
                "storeId", storeId,
                "saved", saved.size()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
