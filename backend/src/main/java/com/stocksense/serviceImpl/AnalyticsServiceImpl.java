package com.stocksense.serviceImpl;

import com.stocksense.dto.AnalyticsDto;
import com.stocksense.dto.StockDto;
import com.stocksense.entity.Stock;
import com.stocksense.mapper.DtoMapper;
import com.stocksense.repository.StockRepository;
import com.stocksense.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AnalyticsServiceImpl implements AnalyticsService {

    @Autowired
    StockRepository stockRepository;

    @Override
    public AnalyticsDto getMarketAnalytics() {
        List<Stock> stocks = stockRepository.findAll();
        List<StockDto> stockDtos = stocks.stream()
                .map(DtoMapper::toStockDto)
                .collect(Collectors.toList());

        // Top Gainers (Limit 5)
        List<StockDto> topGainers = stockDtos.stream()
                .sorted((a, b) -> b.getChangePercent().compareTo(a.getChangePercent()))
                .limit(5)
                .collect(Collectors.toList());

        // Top Losers (Limit 5)
        List<StockDto> topLosers = stockDtos.stream()
                .sorted((a, b) -> a.getChangePercent().compareTo(b.getChangePercent()))
                .limit(5)
                .collect(Collectors.toList());

        // Sector performances
        Map<String, List<StockDto>> stocksBySector = stockDtos.stream()
                .collect(Collectors.groupingBy(StockDto::getSector));

        List<AnalyticsDto.SectorPerformance> sectorPerformances = stocksBySector.entrySet().stream()
                .map(entry -> {
                    String sector = entry.getKey();
                    List<StockDto> sectorStocks = entry.getValue();
                    double avgChange = sectorStocks.stream()
                            .mapToDouble(s -> s.getChangePercent().doubleValue())
                            .average()
                            .orElse(0.0);
                    return AnalyticsDto.SectorPerformance.builder()
                            .sector(sector)
                            .averageChangePercent(BigDecimal.valueOf(avgChange).setScale(2, RoundingMode.HALF_UP))
                            .build();
                })
                .collect(Collectors.toList());

        // Calculate global market metrics
        double marketAvg = stockDtos.stream()
                .mapToDouble(s -> s.getChangePercent().doubleValue())
                .average()
                .orElse(0.0);

        String sentiment = "NEUTRAL";
        if (marketAvg > 0.4) {
            sentiment = "BULLISH";
        } else if (marketAvg < -0.4) {
            sentiment = "BEARISH";
        }

        // Simulating market volatility based on sector changes
        double maxSectorChange = sectorPerformances.stream()
                .mapToDouble(sp -> Math.abs(sp.getAverageChangePercent().doubleValue()))
                .max()
                .orElse(0.0);

        String volatility = "LOW";
        if (maxSectorChange > 1.8) {
            volatility = "HIGH";
        } else if (maxSectorChange > 0.8) {
            volatility = "MEDIUM";
        }

        return AnalyticsDto.builder()
                .topGainers(topGainers)
                .topLosers(topLosers)
                .sectorPerformances(sectorPerformances)
                .marketSentiment(sentiment)
                .marketVolatility(volatility)
                .predictionAccuracy(BigDecimal.valueOf(89.4)) // Simulated baseline accuracy
                .build();
    }
}
