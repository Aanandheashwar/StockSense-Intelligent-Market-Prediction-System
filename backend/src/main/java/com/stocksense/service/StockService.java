package com.stocksense.service;

import com.stocksense.dto.HistoricalDataPoint;
import com.stocksense.dto.StockDto;
import java.util.List;

public interface StockService {
    List<StockDto> getAllStocks();
    List<StockDto> searchStocks(String query);
    List<StockDto> getStocksBySector(String sector);
    StockDto getStockByTicker(String ticker);
    List<HistoricalDataPoint> getStockHistory(String ticker, int days);
    void simulateMarketUpdates();
}
