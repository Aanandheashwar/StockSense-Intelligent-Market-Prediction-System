package com.stocksense.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PredictionDto {
    private Long id;
    private String ticker;
    private LocalDate predictionDate;
    private BigDecimal predictedPrice;
    private Integer forecastHorizon;
    private BigDecimal confidenceScore;
    private String recommendation;
    private String riskLevel;
    private String trendAnalysis;
}
