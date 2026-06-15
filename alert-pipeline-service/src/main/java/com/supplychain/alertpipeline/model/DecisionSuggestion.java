package com.supplychain.alertpipeline.model;

import java.time.Instant;
import java.util.List;

public class DecisionSuggestion {

    private List<String> suggestions;
    private Instant generatedAt;

    public DecisionSuggestion() {}

    public DecisionSuggestion(List<String> suggestions, Instant generatedAt) {
        this.suggestions = suggestions;
        this.generatedAt = generatedAt;
    }

    public List<String> getSuggestions() { return suggestions; }
    public void setSuggestions(List<String> suggestions) { this.suggestions = suggestions; }

    public Instant getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(Instant generatedAt) { this.generatedAt = generatedAt; }
}
