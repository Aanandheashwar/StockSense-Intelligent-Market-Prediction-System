package com.stocksense.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HistoricalDataPoint {
    private LocalDate date;
    private BigDecimal open;
    private BigDecimal high;
    private BigDecimal low;
    private BigDecimal close;
    private Long volume;
    
    // Technical Indicators
    private BigDecimal sma20;
    private BigDecimal ema12;
    private BigDecimal ema26;
    private BigDecimal rsi;
    private BigDecimal macd;
    private BigDecimal macdSignal;
    private BigDecimal bbandsUpper;
    private BigDecimal bbandsMiddle;
    private BigDecimal bbandsLower;
}
