package com.stocksense.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MarketNewsDto {
    private Long id;
    private String title;
    private String summary;
    private String source;
    private String url;
    private LocalDateTime publishDate;
    private String sentiment;
    private String relatedTickers;
}
