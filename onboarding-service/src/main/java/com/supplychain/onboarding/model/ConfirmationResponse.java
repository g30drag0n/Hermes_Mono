package com.supplychain.onboarding.model;

import java.util.List;

public class ConfirmationResponse {

    private List<SkuMapping> mappings;
    private List<SkuRow> unmatched;
    private int totalRows;
    private int matchedRows;

    public List<SkuMapping> getMappings() { return mappings; }
    public void setMappings(List<SkuMapping> mappings) { this.mappings = mappings; }

    public List<SkuRow> getUnmatched() { return unmatched; }
    public void setUnmatched(List<SkuRow> unmatched) { this.unmatched = unmatched; }

    public int getTotalRows() { return totalRows; }
    public void setTotalRows(int totalRows) { this.totalRows = totalRows; }

    public int getMatchedRows() { return matchedRows; }
    public void setMatchedRows(int matchedRows) { this.matchedRows = matchedRows; }
}
