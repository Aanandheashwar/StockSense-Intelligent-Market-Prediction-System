package com.stocksense.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDate;

@Document(collection = "predictions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Prediction {
    @Id
    private Long id;

    private String ticker;
    private LocalDate predictionDate;
    private BigDecimal predictedPrice;
    private Integer forecastHorizon; // in days, e.g. 1, 7, 30
    private BigDecimal confidenceScore; // e.g. 85.50 for 85.5%
    private String recommendation; // BUY, SELL, HOLD
    private String riskLevel; // LOW, MEDIUM, HIGH
    private String trendAnalysis; // descriptive text of the AI insights
}
