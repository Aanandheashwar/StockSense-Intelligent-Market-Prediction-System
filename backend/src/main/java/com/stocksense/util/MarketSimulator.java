package com.stocksense.util;

import com.stocksense.dto.HistoricalDataPoint;
import com.stocksense.entity.MarketNews;
import com.stocksense.entity.Prediction;
import com.stocksense.entity.Stock;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

@Component
public class MarketSimulator {
    private final Random random = new Random();

    // Helper to generate a scale value
    private BigDecimal bd(double val) {
        return BigDecimal.valueOf(val).setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Generates simulated historical data points for a stock.
     */
    public List<HistoricalDataPoint> generateHistory(Stock stock, int days) {
        List<HistoricalDataPoint> history = new ArrayList<>();
        LocalDate today = LocalDate.now();
        
        // Start generating from 'days' ago up to yesterday
        BigDecimal currentPrice = stock.getPrice();
        double drift = 0.0002; // slight upward drift
        double volatility = getSectorVolatility(stock.getSector());
        
        List<BigDecimal> prices = new ArrayList<>();
        // Pre-simulate prices in reverse
        for (int i = 0; i < days; i++) {
            prices.add(currentPrice);
            double changePercent = drift + volatility * random.nextGaussian();
            double factor = 1 + changePercent;
            currentPrice = currentPrice.divide(BigDecimal.valueOf(factor), 6, RoundingMode.HALF_UP);
            if (currentPrice.doubleValue() < 1.0) {
                currentPrice = BigDecimal.valueOf(1.0);
            }
        }
        
        Collections.reverse(prices);
        
        // Populate standard OHLCV
        for (int i = 0; i < days; i++) {
            LocalDate date = today.minusDays(days - 1 - i);
            BigDecimal close = prices.get(i).setScale(2, RoundingMode.HALF_UP);
            
            // Random high/low/open based on close
            double dailyVol = volatility * 1.5;
            BigDecimal open = close.multiply(BigDecimal.valueOf(1 + dailyVol * (random.nextDouble() - 0.5))).setScale(2, RoundingMode.HALF_UP);
            BigDecimal high = close.max(open).multiply(BigDecimal.valueOf(1 + dailyVol * random.nextDouble() * 0.5)).setScale(2, RoundingMode.HALF_UP);
            BigDecimal low = close.min(open).multiply(BigDecimal.valueOf(1 - dailyVol * random.nextDouble() * 0.5)).setScale(2, RoundingMode.HALF_UP);
            
            if (low.doubleValue() < 0.1) {
                low = BigDecimal.valueOf(0.1);
            }
            
            long baseVol = stock.getVolume() / 250; // average daily volume
            long volume = (long) (baseVol * (0.5 + random.nextDouble()));

            history.add(HistoricalDataPoint.builder()
                    .date(date)
                    .open(open)
                    .high(high)
                    .low(low)
                    .close(close)
                    .volume(volume)
                    .build());
        }

        // Calculate Technical Indicators on the series
        calculateIndicators(history);

        return history;
    }

    private double getSectorVolatility(String sector) {
        return switch (sector.toUpperCase()) {
            case "TECHNOLOGY", "BIOTECH" -> 0.025; // High volatility
            case "FINANCIALS", "ENERGY" -> 0.018;  // Medium-high volatility
            case "HEALTHCARE", "CONSUMER DISCRETIONARY" -> 0.015; // Medium volatility
            case "UTILITIES", "CONSUMER STAPLES" -> 0.010; // Low volatility
            default -> 0.015;
        };
    }

    /**
     * Mathematical calculations for indicators (SMA, EMA, RSI, MACD, Bollinger Bands).
     */
    private void calculateIndicators(List<HistoricalDataPoint> history) {
        int size = history.size();
        if (size == 0) return;

        // 1. SMA 20
        for (int i = 0; i < size; i++) {
            if (i >= 19) {
                double sum = 0;
                for (int j = i - 19; j <= i; j++) {
                    sum += history.get(j).getClose().doubleValue();
                }
                history.get(i).setSma20(bd(sum / 20.0));
            } else {
                history.get(i).setSma20(history.get(i).getClose());
            }
        }

        // 2. EMA 12 and EMA 26
        double ema12 = history.get(0).getClose().doubleValue();
        double ema26 = history.get(0).getClose().doubleValue();
        history.get(0).setEma12(bd(ema12));
        history.get(0).setEma26(bd(ema26));

        double k12 = 2.0 / (12 + 1);
        double k26 = 2.0 / (26 + 1);

        for (int i = 1; i < size; i++) {
            double close = history.get(i).getClose().doubleValue();
            ema12 = close * k12 + ema12 * (1 - k12);
            ema26 = close * k26 + ema26 * (1 - k26);
            history.get(i).setEma12(bd(ema12));
            history.get(i).setEma26(bd(ema26));
        }

        // 3. MACD and MACD Signal (EMA 9 of MACD)
        for (int i = 0; i < size; i++) {
            double macd = history.get(i).getEma12().doubleValue() - history.get(i).getEma26().doubleValue();
            history.get(i).setMacd(bd(macd));
        }

        double macdSignal = history.get(0).getMacd().doubleValue();
        history.get(0).setMacdSignal(bd(macdSignal));
        double k9 = 2.0 / (9 + 1);
        for (int i = 1; i < size; i++) {
            double macd = history.get(i).getMacd().doubleValue();
            macdSignal = macd * k9 + macdSignal * (1 - k9);
            history.get(i).setMacdSignal(bd(macdSignal));
        }

        // 4. RSI (14 days)
        double avgGain = 0;
        double avgLoss = 0;
        
        // Initial RSI
        if (size > 14) {
            double gains = 0;
            double losses = 0;
            for (int i = 1; i <= 14; i++) {
                double change = history.get(i).getClose().doubleValue() - history.get(i - 1).getClose().doubleValue();
                if (change > 0) gains += change;
                else losses += Math.abs(change);
            }
            avgGain = gains / 14.0;
            avgLoss = losses / 14.0;
            double rs = avgLoss == 0 ? 100 : avgGain / avgLoss;
            history.get(14).setRsi(bd(100 - (100 / (1 + rs))));

            for (int i = 15; i < size; i++) {
                double change = history.get(i).getClose().doubleValue() - history.get(i - 1).getClose().doubleValue();
                double gain = change > 0 ? change : 0;
                double loss = change < 0 ? Math.abs(change) : 0;
                avgGain = (avgGain * 13 + gain) / 14.0;
                avgLoss = (avgLoss * 13 + loss) / 14.0;
                double rsCurrent = avgLoss == 0 ? 100 : avgGain / avgLoss;
                history.get(i).setRsi(bd(100 - (100 / (1 + rsCurrent))));
            }
        }

        // Fill remaining RSI values with baseline
        for (int i = 0; i < Math.min(14, size); i++) {
            history.get(i).setRsi(bd(50));
        }

        // 5. Bollinger Bands (20 days)
        for (int i = 0; i < size; i++) {
            if (i >= 19) {
                double sma = history.get(i).getSma20().doubleValue();
                double sumSq = 0;
                for (int j = i - 19; j <= i; j++) {
                    double diff = history.get(j).getClose().doubleValue() - sma;
                    sumSq += diff * diff;
                }
                double stdDev = Math.sqrt(sumSq / 20.0);
                history.get(i).setBbandsMiddle(bd(sma));
                history.get(i).setBbandsUpper(bd(sma + 2 * stdDev));
                history.get(i).setBbandsLower(bd(sma - 2 * stdDev));
            } else {
                double val = history.get(i).getClose().doubleValue();
                history.get(i).setBbandsMiddle(bd(val));
                history.get(i).setBbandsUpper(bd(val * 1.05));
                history.get(i).setBbandsLower(bd(val * 0.95));
            }
        }
    }

    /**
     * Simulates future predictions based on technical metrics.
     */
    public Prediction generatePrediction(Stock stock, int horizon) {
        List<HistoricalDataPoint> history = generateHistory(stock, 50);
        HistoricalDataPoint latest = history.get(history.size() - 1);
        
        double currentPrice = stock.getPrice().doubleValue();
        double rsi = latest.getRsi().doubleValue();
        double macd = latest.getMacd().doubleValue();
        double macdSig = latest.getMacdSignal().doubleValue();

        // Calculate simple trend direction based on indicators
        double trendDirection = 0;
        
        // RSI influence: low RSI is oversold -> bullish reversal. High RSI is overbought -> bearish reversal.
        if (rsi < 30) trendDirection += 0.25;
        else if (rsi > 70) trendDirection -= 0.25;
        
        // MACD crossover
        if (macd > macdSig) trendDirection += 0.2;
        else trendDirection -= 0.2;

        // Current price relative to SMA20
        double sma20 = latest.getSma20().doubleValue();
        if (currentPrice > sma20) trendDirection += 0.15;
        else trendDirection -= 0.15;

        // Sector baseline growth
        double sectorDrift = switch (stock.getSector().toUpperCase()) {
            case "TECHNOLOGY" -> 0.05;
            case "BIOTECH" -> 0.08;
            case "UTILITIES" -> 0.02;
            default -> 0.03;
        };

        // Projected growth rate
        double projectedGrowth = (trendDirection * 0.08) + (sectorDrift * (horizon / 30.0)) + (random.nextDouble() - 0.5) * 0.05;
        double predictedValue = currentPrice * (1 + projectedGrowth);
        if (predictedValue < 0.1) predictedValue = 0.1;

        // Build Recommendation
        String recommendation;
        String riskLevel;
        double totalScore = trendDirection + (projectedGrowth > 0 ? 0.2 : -0.2);
        
        if (totalScore > 0.15) {
            recommendation = "BUY";
        } else if (totalScore < -0.15) {
            recommendation = "SELL";
        } else {
            recommendation = "HOLD";
        }

        // Confidence calculation
        double confidence = 75.0 + Math.abs(totalScore) * 15.0 + (random.nextDouble() * 5.0);
        if (confidence > 98.0) confidence = 98.0;
        if (confidence < 60.0) confidence = 60.0;

        // Risk Level mapping
        double vol = getSectorVolatility(stock.getSector());
        if (vol > 0.022) {
            riskLevel = "HIGH";
        } else if (vol < 0.013) {
            riskLevel = "LOW";
        } else {
            riskLevel = "MEDIUM";
        }

        // Build simple narrative
        String timeStr = horizon == 1 ? "tomorrow" : (horizon + " days");
        String trendWord = projectedGrowth > 0 ? "bullish" : "bearish";
        String trendText = String.format("Based on technical indicator configurations (RSI at %d and MACD %s), the AI predictive algorithm detects a %s trajectory for %s over the next %s. There is a confidence index of %.1f%% that the price will target around $%.2f. Risk assessment is rated %s due to standard sector volatility.",
                (int)rsi, macd > macdSig ? "bullish crossover" : "bearish crossover", trendWord, stock.getTicker(), timeStr, confidence, predictedValue, riskLevel);

        return Prediction.builder()
                .ticker(stock.getTicker())
                .predictionDate(LocalDate.now().plusDays(horizon))
                .forecastHorizon(horizon)
                .predictedPrice(bd(predictedValue))
                .confidenceScore(bd(confidence))
                .recommendation(recommendation)
                .riskLevel(riskLevel)
                .trendAnalysis(trendText)
                .build();
    }

    /**
     * Synthesizes market news articles.
     */
    public List<MarketNews> generateNews(List<Stock> availableStocks) {
        List<MarketNews> newsList = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        
        String[] techTitles = {
            "AI Supercycles Spur Huge Tech Stock Rally",
            "Chip Allocation Challenges Slow Cloud Infrastructure Expansion",
            "Anticipated Anti-Trust Hearings Stir Big Tech Valuations",
            "Next-Gen Silicon Architectures Unveiled with Impressive Efficiency",
            "SaaS Valuation Metrics Readjust After Cloud Margin Expansions",
            "Quantum Computing Frameworks Exit Lab Validation Phase"
        };
        String[] techSummaries = {
            "Technological investments in artificial intelligence and automation are continuing to propel enterprise capital budgets, establishing solid demand floors for leading microchip designers and cloud providers.",
            "Demand for advanced computational hardware remains constrained by packaging capacities at major foundries, forcing hyperscalers to lease pre-existing infrastructure.",
            "Federal regulators announce updated guidelines focusing on acquisition reviews and licensing terms in automated software sectors, prompting mild tech correction.",
            "Leading chip designers announce multi-core processor enhancements designed specifically for decentralized edge-device modeling, reducing latency benchmarks by 40%.",
            "Enterprise SaaS valuations see upward revisions as major platforms report gross margin expansions, driven by optimization of artificial intelligence operational models.",
            "Research departments at prominent tech entities report successful validation of quantum-assisted cryptographic modules, indicating closer commercial application phases."
        };

        String[] financeTitles = {
            "Central Banks Project Moderate Rate Shifts as Inflation Eases",
            "Regional Commercial Banks Report Resilient Loan Metrics for Q2",
            "Alternative Liquidity Assets Gain Capital Flow Inflows Amid Currency Swings",
            "Consumer Credit Resilience Supports Retail Holding Stocks",
            "Decarbonization Budgets Drive Massive Green Utility Capital Inflows"
        };
        String[] financeSummaries = {
            "Monetary policy committees signal readiness to calibrate interest benchmarks in response to stabilized core cost gauges, providing confidence to asset managers.",
            "Lending portfolios continue to show positive asset quality metrics despite prior concerns of elevated default frequencies in commercial real estate classes.",
            "Institutional hedging strategies show expanding allocations to alternative collateral tokens as international reserve dynamics continue to shift.",
            "Latest consumer credit indicators display stable repayment ratios, easing prior concerns over rising leverage bounds in general retail portfolios.",
            "State infrastructure credits trigger multi-billion dollar capital expansions in clean electric grids, lifting renewable asset valuations to historical peaks."
        };

        String[] bioTitles = {
            "Breakthrough Gene-Editing Regulatory Clearances Spark Biotech Rally",
            "Phase-III Clinical Clearances Support Rare Disease Treatment Approvals"
        };
        String[] bioSummaries = {
            "Healthcare authorities approve experimental therapeutic methods utilizing cellular editing frameworks, establishing new precedents for orphan conditions.",
            "Final stage patient evaluations meet critical primary endpoints, validating the safety profile of localized molecular treatments. Share pricing jumps 15%."
        };

        // Create tech news
        for (int i = 0; i < techTitles.length; i++) {
            newsList.add(MarketNews.builder()
                    .title(techTitles[i])
                    .summary(techSummaries[i])
                    .source(random.nextBoolean() ? "Bloomberg Terminal" : "Reuters Financial")
                    .url("https://www.stocksense.com/news/tech-" + i)
                    .publishDate(now.minusHours(i * 3 + 1))
                    .sentiment(i % 3 == 0 ? "POSITIVE" : (i % 3 == 1 ? "NEUTRAL" : "NEGATIVE"))
                    .relatedTickers("AAPL,MSFT,NVDA")
                    .build());
        }

        // Create financial news
        for (int i = 0; i < financeTitles.length; i++) {
            newsList.add(MarketNews.builder()
                    .title(financeTitles[i])
                    .summary(financeSummaries[i])
                    .source("Financial Times")
                    .url("https://www.stocksense.com/news/finance-" + i)
                    .publishDate(now.minusHours(i * 4 + 2))
                    .sentiment(i == 0 ? "POSITIVE" : "NEUTRAL")
                    .relatedTickers("JPM,GS,BAC")
                    .build());
        }

        // Create biotech news
        for (int i = 0; i < bioTitles.length; i++) {
            newsList.add(MarketNews.builder()
                    .title(bioTitles[i])
                    .summary(bioSummaries[i])
                    .source("BioWorld Report")
                    .url("https://www.stocksense.com/news/bio-" + i)
                    .publishDate(now.minusHours(i * 5 + 4))
                    .sentiment("POSITIVE")
                    .relatedTickers("PFE,MRNA,JNJ")
                    .build());
        }

        return newsList;
    }
}
