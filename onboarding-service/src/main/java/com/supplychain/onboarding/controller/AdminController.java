package com.supplychain.onboarding.controller;

import com.supplychain.onboarding.model.StoreRequest;
import com.supplychain.onboarding.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/admin")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @PostMapping("/cache/evict")
    public ResponseEntity<?> evictCache() {
        adminService.evictCommodityCache();
        return ResponseEntity.ok(Map.of("message", "Commodity cache reloaded"));
    }

    @GetMapping("/commodities")
    public ResponseEntity<?> getCommodities() {
        return ResponseEntity.ok(Map.of("commodities", adminService.getCommodities()));
    }

    @PostMapping("/stores")
    public ResponseEntity<?> createStore(@RequestBody StoreRequest request) {
        try {
            var store = adminService.createStore(request);
            return ResponseEntity.ok(store);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/stores/{storeId}")
    public ResponseEntity<?> getStore(@PathVariable String storeId) {
        var result = adminService.getStore(storeId);
        if (result == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/alerts/{storeId}")
    public ResponseEntity<?> getAlertHistory(@PathVariable String storeId) {
        return ResponseEntity.ok(adminService.getAlertHistory(storeId));
    }
}
