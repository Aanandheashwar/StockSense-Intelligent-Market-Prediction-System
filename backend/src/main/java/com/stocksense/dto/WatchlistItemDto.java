package com.stocksense.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WatchlistItemDto {
    private Long id;
    private String stockTicker;
    private String stockName;
    private BigDecimal currentPrice;
    private BigDecimal changePercent;
    private BigDecimal targetPriceLower;
    private BigDecimal targetPriceUpper;
}
