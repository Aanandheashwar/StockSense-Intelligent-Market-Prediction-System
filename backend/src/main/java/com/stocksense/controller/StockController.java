package com.stocksense.controller;

import com.stocksense.dto.HistoricalDataPoint;
import com.stocksense.dto.StockDto;
import com.stocksense.service.StockService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/stocks")
public class StockController {

    @Autowired
    StockService stockService;

    @GetMapping
    public ResponseEntity<List<StockDto>> getStocks(
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "sector", required = false) String sector) {
        if (sector != null && !sector.trim().isEmpty()) {
            return ResponseEntity.ok(stockService.getStocksBySector(sector));
        }
        return ResponseEntity.ok(stockService.searchStocks(search));
    }

    @GetMapping("/{ticker}")
    public ResponseEntity<StockDto> getStockByTicker(@PathVariable("ticker") String ticker) {
        return ResponseEntity.ok(stockService.getStockByTicker(ticker));
    }

    @GetMapping("/{ticker}/history")
    public ResponseEntity<List<HistoricalDataPoint>> getStockHistory(
            @PathVariable("ticker") String ticker,
            @RequestParam(value = "days", defaultValue = "30") int days) {
        return ResponseEntity.ok(stockService.getStockHistory(ticker, days));
    }
}
