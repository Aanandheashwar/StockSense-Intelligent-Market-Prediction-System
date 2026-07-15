package com.stocksense.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReportDto {
    private String title;
    private String type; // PORTFOLIO, PREDICTION, INVESTMENT_SUMMARY
    private String userName;
    private LocalDateTime generatedAt;
    
    // Details
    private PortfolioDto portfolioDetails;
    private List<PredictionDto> predictionDetails;
    private String summaryText;
}
