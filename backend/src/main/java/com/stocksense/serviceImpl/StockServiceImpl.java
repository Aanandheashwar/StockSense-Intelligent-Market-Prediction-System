package com.stocksense.serviceImpl;

import com.stocksense.dto.HistoricalDataPoint;
import com.stocksense.dto.StockDto;
import com.stocksense.entity.Stock;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.mapper.DtoMapper;
import com.stocksense.repository.StockRepository;
import com.stocksense.service.StockService;
import com.stocksense.util.MarketSimulator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class StockServiceImpl implements StockService {

    @Autowired
    StockRepository stockRepository;

    @Autowired
    MarketSimulator marketSimulator;

    private final Random random = new Random();

    @Override
    public List<StockDto> getAllStocks() {
        return stockRepository.findAll().stream()
                .map(DtoMapper::toStockDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<StockDto> searchStocks(String query) {
        if (query == null || query.trim().isEmpty()) {
            return getAllStocks();
        }
        return stockRepository.searchStocks(query).stream()
                .map(DtoMapper::toStockDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<StockDto> getStocksBySector(String sector) {
        return stockRepository.findBySector(sector).stream()
                .map(DtoMapper::toStockDto)
                .collect(Collectors.toList());
    }

    @Override
    public StockDto getStockByTicker(String ticker) {
        Stock stock = stockRepository.findById(ticker)
                .orElseThrow(() -> new ResourceNotFoundException("Stock not found with ticker: " + ticker));
        return DtoMapper.toStockDto(stock);
    }

    @Override
    public List<HistoricalDataPoint> getStockHistory(String ticker, int days) {
        Stock stock = stockRepository.findById(ticker)
                .orElseThrow(() -> new ResourceNotFoundException("Stock not found with ticker: " + ticker));
        return marketSimulator.generateHistory(stock, days);
    }

    @Override
    @Transactional
    @Scheduled(fixedDelay = 10000) // update every 10 seconds
    public void simulateMarketUpdates() {
        List<Stock> stocks = stockRepository.findAll();
        if (stocks.isEmpty()) return;

        for (Stock stock : stocks) {
            double volatility = 0.003; // small price fluctuation
            double change = 1 + (random.nextDouble() - 0.5) * volatility;
            BigDecimal newPrice = stock.getPrice().multiply(BigDecimal.valueOf(change))
                    .setScale(2, RoundingMode.HALF_UP);

            if (newPrice.doubleValue() < 1.0) {
                newPrice = BigDecimal.valueOf(1.0);
            }

            stock.setPrice(newPrice);
            if (newPrice.compareTo(stock.getHighPrice()) > 0) {
                stock.setHighPrice(newPrice);
            }
            if (newPrice.compareTo(stock.getLowPrice()) < 0) {
                stock.setLowPrice(newPrice);
            }

            // increment volume
            stock.setVolume(stock.getVolume() + random.nextInt(100, 1500));

            stockRepository.save(stock);
        }
    }
}
