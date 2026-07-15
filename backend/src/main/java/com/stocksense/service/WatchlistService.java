package com.stocksense.service;

import com.stocksense.dto.WatchlistDto;

import java.math.BigDecimal;
import java.util.List;

public interface WatchlistService {
    List<WatchlistDto> getWatchlistsByUser(String username);
    WatchlistDto getWatchlistById(Long id, String username);
    WatchlistDto createWatchlist(String username, String name);
    WatchlistDto addStockToWatchlist(Long id, String username, String ticker, BigDecimal lowerBound, BigDecimal upperBound);
    WatchlistDto removeStockFromWatchlist(Long id, String username, String ticker);
    void deleteWatchlist(Long id, String username);
}
