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
public class PortfolioItemDto {
    private Long id;
    private String stockTicker;
    private String stockName;
    private BigDecimal currentPrice;
    private BigDecimal quantity;
    private BigDecimal buyPrice;
    private LocalDate purchaseDate;
    private BigDecimal currentValue;
    private BigDecimal profitLoss;
    private BigDecimal profitLossPercentage;
}
