package com.supplychain.enrichment.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "commodity_keyword")
public class CommodityKeywordEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "commodity", nullable = false)
    private String commodity;

    @Column(name = "keyword", nullable = false)
    private String keyword;
}
