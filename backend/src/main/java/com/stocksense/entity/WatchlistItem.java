package com.stocksense.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;

@Document(collection = "watchlist_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WatchlistItem {
    @Id
    private Long id;

    @DBRef
    private Watchlist watchlist;

    private String stockTicker;
    private BigDecimal targetPriceLower;
    private BigDecimal targetPriceUpper;
}
