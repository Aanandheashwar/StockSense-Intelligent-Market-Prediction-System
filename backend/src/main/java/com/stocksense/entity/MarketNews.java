package com.stocksense.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "market_news")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MarketNews {
    @Id
    private Long id;

    private String title;
    private String summary;
    private String source;
    private String url;
    private LocalDateTime publishDate;
    private String sentiment; // POSITIVE, NEGATIVE, NEUTRAL
    private String relatedTickers; // e.g. "AAPL,MSFT"
}
