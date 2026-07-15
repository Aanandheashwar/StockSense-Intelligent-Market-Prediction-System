package com.stocksense.service;

import com.stocksense.dto.MarketNewsDto;
import java.util.List;

public interface NewsService {
    List<MarketNewsDto> getNews();
    List<MarketNewsDto> getNewsByTicker(String ticker);
}
