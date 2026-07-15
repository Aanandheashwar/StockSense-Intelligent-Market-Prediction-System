package com.stocksense.mapper;

import com.stocksense.dto.*;
import com.stocksense.entity.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

public class DtoMapper {

    public static UserDto toUserDto(User user) {
        if (user == null) return null;
        return UserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .avatarUrl(user.getAvatarUrl())
                .themePreference(user.getThemePreference())
                .emailNotificationsEnabled(user.isEmailNotificationsEnabled())
                .securityAlertsEnabled(user.isSecurityAlertsEnabled())
                .roles(user.getRoles().stream()
                        .map(role -> role.getName().name())
                        .collect(Collectors.toList()))
                .build();
    }

    public static StockDto toStockDto(Stock stock) {
        if (stock == null) return null;
        
        BigDecimal changeValue = stock.getPrice().subtract(stock.getPrevClose());
        BigDecimal changePercent = BigDecimal.ZERO;
        if (stock.getPrevClose().compareTo(BigDecimal.ZERO) > 0) {
            changePercent = changeValue.multiply(BigDecimal.valueOf(100))
                    .divide(stock.getPrevClose(), 2, RoundingMode.HALF_UP);
        }

        return StockDto.builder()
                .ticker(stock.getTicker())
                .name(stock.getName())
                .sector(stock.getSector())
                .price(stock.getPrice())
                .prevClose(stock.getPrevClose())
                .openPrice(stock.getOpenPrice())
                .highPrice(stock.getHighPrice())
                .lowPrice(stock.getLowPrice())
                .volume(stock.getVolume())
                .marketCap(stock.getMarketCap())
                .peRatio(stock.getPeRatio())
                .dividendYield(stock.getDividendYield())
                .beta(stock.getBeta())
                .changeValue(changeValue.setScale(2, RoundingMode.HALF_UP))
                .changePercent(changePercent.setScale(2, RoundingMode.HALF_UP))
                .build();
    }

    public static PredictionDto toPredictionDto(Prediction prediction) {
        if (prediction == null) return null;
        return PredictionDto.builder()
                .id(prediction.getId())
                .ticker(prediction.getTicker())
                .predictionDate(prediction.getPredictionDate())
                .predictedPrice(prediction.getPredictedPrice())
                .forecastHorizon(prediction.getForecastHorizon())
                .confidenceScore(prediction.getConfidenceScore())
                .recommendation(prediction.getRecommendation())
                .riskLevel(prediction.getRiskLevel())
                .trendAnalysis(prediction.getTrendAnalysis())
                .build();
    }

    public static PortfolioItemDto toPortfolioItemDto(PortfolioItem item, Stock stock) {
        if (item == null) return null;
        
        BigDecimal currentPrice = stock != null ? stock.getPrice() : item.getBuyPrice();
        BigDecimal currentValue = currentPrice.multiply(item.getQuantity());
        BigDecimal costValue = item.getBuyPrice().multiply(item.getQuantity());
        BigDecimal profitLoss = currentValue.subtract(costValue);
        BigDecimal profitLossPercent = BigDecimal.ZERO;
        
        if (costValue.compareTo(BigDecimal.ZERO) > 0) {
            profitLossPercent = profitLoss.multiply(BigDecimal.valueOf(100))
                    .divide(costValue, 2, RoundingMode.HALF_UP);
        }

        return PortfolioItemDto.builder()
                .id(item.getId())
                .stockTicker(item.getStockTicker())
                .stockName(stock != null ? stock.getName() : "Unknown Stock")
                .currentPrice(currentPrice)
                .quantity(item.getQuantity())
                .buyPrice(item.getBuyPrice())
                .purchaseDate(item.getPurchaseDate())
                .currentValue(currentValue.setScale(2, RoundingMode.HALF_UP))
                .profitLoss(profitLoss.setScale(2, RoundingMode.HALF_UP))
                .profitLossPercentage(profitLossPercent.setScale(2, RoundingMode.HALF_UP))
                .build();
    }

    public static PortfolioDto toPortfolioDto(Portfolio portfolio, List<Stock> allStocks) {
        if (portfolio == null) return null;

        List<PortfolioItemDto> itemDtos = portfolio.getItems().stream().map(item -> {
            Stock matchingStock = allStocks.stream()
                    .filter(s -> s.getTicker().equals(item.getStockTicker()))
                    .findFirst()
                    .orElse(null);
            return toPortfolioItemDto(item, matchingStock);
        }).collect(Collectors.toList());

        BigDecimal totalValue = BigDecimal.ZERO;
        BigDecimal totalCost = BigDecimal.ZERO;

        for (PortfolioItemDto item : itemDtos) {
            totalValue = totalValue.add(item.getCurrentValue());
            totalCost = totalCost.add(item.getBuyPrice().multiply(item.getQuantity()));
        }

        BigDecimal totalProfitLoss = totalValue.subtract(totalCost);
        BigDecimal totalProfitLossPercent = BigDecimal.ZERO;
        if (totalCost.compareTo(BigDecimal.ZERO) > 0) {
            totalProfitLossPercent = totalProfitLoss.multiply(BigDecimal.valueOf(100))
                    .divide(totalCost, 2, RoundingMode.HALF_UP);
        }

        return PortfolioDto.builder()
                .id(portfolio.getId())
                .name(portfolio.getName())
                .description(portfolio.getDescription())
                .riskScore(portfolio.getRiskScore())
                .createdAt(portfolio.getCreatedAt())
                .items(itemDtos)
                .totalValue(totalValue.setScale(2, RoundingMode.HALF_UP))
                .totalCost(totalCost.setScale(2, RoundingMode.HALF_UP))
                .totalProfitLoss(totalProfitLoss.setScale(2, RoundingMode.HALF_UP))
                .totalProfitLossPercentage(totalProfitLossPercent.setScale(2, RoundingMode.HALF_UP))
                .build();
    }

    public static WatchlistItemDto toWatchlistItemDto(WatchlistItem item, Stock stock) {
        if (item == null) return null;
        
        BigDecimal currentPrice = stock != null ? stock.getPrice() : BigDecimal.ZERO;
        BigDecimal changePercent = BigDecimal.ZERO;
        
        if (stock != null && stock.getPrevClose().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal change = stock.getPrice().subtract(stock.getPrevClose());
            changePercent = change.multiply(BigDecimal.valueOf(100))
                    .divide(stock.getPrevClose(), 2, RoundingMode.HALF_UP);
        }

        return WatchlistItemDto.builder()
                .id(item.getId())
                .stockTicker(item.getStockTicker())
                .stockName(stock != null ? stock.getName() : "Unknown Stock")
                .currentPrice(currentPrice)
                .changePercent(changePercent.setScale(2, RoundingMode.HALF_UP))
                .targetPriceLower(item.getTargetPriceLower())
                .targetPriceUpper(item.getTargetPriceUpper())
                .build();
    }

    public static WatchlistDto toWatchlistDto(Watchlist watchlist, List<Stock> allStocks) {
        if (watchlist == null) return null;

        List<WatchlistItemDto> items = watchlist.getItems().stream().map(item -> {
            Stock matchingStock = allStocks.stream()
                    .filter(s -> s.getTicker().equals(item.getStockTicker()))
                    .findFirst()
                    .orElse(null);
            return toWatchlistItemDto(item, matchingStock);
        }).collect(Collectors.toList());

        return WatchlistDto.builder()
                .id(watchlist.getId())
                .name(watchlist.getName())
                .items(items)
                .build();
    }

    public static MarketNewsDto toMarketNewsDto(MarketNews news) {
        if (news == null) return null;
        return MarketNewsDto.builder()
                .id(news.getId())
                .title(news.getTitle())
                .summary(news.getSummary())
                .source(news.getSource())
                .url(news.getUrl())
                .publishDate(news.getPublishDate())
                .sentiment(news.getSentiment())
                .relatedTickers(news.getRelatedTickers())
                .build();
    }
}
