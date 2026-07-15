package com.stocksense.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;

@Document(collection = "stocks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Stock {
    @Id
    private String ticker; // e.g. "AAPL", "MSFT"

    private String name;
    private String sector;
    private BigDecimal price;
    private BigDecimal prevClose;
    private BigDecimal openPrice;
    private BigDecimal highPrice;
    private BigDecimal lowPrice;
    private Long volume;
    private BigDecimal marketCap;
    private BigDecimal peRatio;
    private BigDecimal dividendYield;
    private BigDecimal beta;
}
