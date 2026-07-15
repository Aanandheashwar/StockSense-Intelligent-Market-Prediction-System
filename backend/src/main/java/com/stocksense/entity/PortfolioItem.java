package com.stocksense.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDate;

@Document(collection = "portfolio_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PortfolioItem {
    @Id
    private Long id;

    @DBRef
    private Portfolio portfolio;

    private String stockTicker;
    private BigDecimal quantity;
    private BigDecimal buyPrice;
    private LocalDate purchaseDate;
}
