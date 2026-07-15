package com.stocksense.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalyticsDto {
    private List<StockDto> topGainers;
    private List<StockDto> topLosers;
    private List<SectorPerformance> sectorPerformances;
    private String marketSentiment;
    private String marketVolatility;
    private BigDecimal predictionAccuracy; // e.g. 89.2

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SectorPerformance {
        private String sector;
        private BigDecimal averageChangePercent;
    }
}
