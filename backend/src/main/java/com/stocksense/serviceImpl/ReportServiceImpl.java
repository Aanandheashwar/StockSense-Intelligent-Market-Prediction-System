package com.stocksense.serviceImpl;

import com.stocksense.dto.*;
import com.stocksense.entity.*;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.mapper.DtoMapper;
import com.stocksense.repository.*;
import com.stocksense.service.ReportService;
import com.stocksense.util.MarketSimulator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReportServiceImpl implements ReportService {

    @Autowired
    PortfolioRepository portfolioRepository;

    @Autowired
    StockRepository stockRepository;

    @Autowired
    PredictionRepository predictionRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    MarketSimulator marketSimulator;

    @Override
    public ReportDto generatePortfolioReport(Long portfolioId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        
        Portfolio portfolio = portfolioRepository.findByIdAndUser(portfolioId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio not found: " + portfolioId));

        List<Stock> allStocks = stockRepository.findAll();
        PortfolioDto pDto = DtoMapper.toPortfolioDto(portfolio, allStocks);

        // Generate custom summary textual analysis
        StringBuilder summary = new StringBuilder();
        summary.append(String.format("Executive Wealth Management Summary for %s %s.\n", user.getFirstName(), user.getLastName()));
        summary.append(String.format("Your portfolio '%s' holds a net value of $%s as of %s. ", pDto.getName(), pDto.getTotalValue(), LocalDate.now()));
        
        BigDecimal pnl = pDto.getTotalProfitLoss();
        if (pnl.compareTo(BigDecimal.ZERO) >= 0) {
            summary.append(String.format("The portfolio shows net positive growth of $%s (%s%%). ", pnl, pDto.getTotalProfitLossPercentage()));
        } else {
            summary.append(String.format("The portfolio has experienced a net decline of $%s (%s%%). ", pnl.abs(), pDto.getTotalProfitLossPercentage()));
        }

        summary.append(String.format("Based on asset allocation, the total risk profile is classified as %s/100. ", pDto.getRiskScore()));
        
        if (pDto.getRiskScore() > 60) {
            summary.append("This indicates a high-growth, high-volatility model. Consider diversifying into utilities or defensive financials to safeguard returns.");
        } else if (pDto.getRiskScore() < 30) {
            summary.append("This is a low-risk defensive configuration. If seeking higher capital returns, consider adding moderate tech assets.");
        } else {
            summary.append("Your portfolio maintains a highly balanced risk-reward posture suitable for long-term growth.");
        }

        return ReportDto.builder()
                .title("Portfolio Performance Executive Report")
                .type("PORTFOLIO")
                .userName(user.getUsername())
                .generatedAt(LocalDateTime.now())
                .portfolioDetails(pDto)
                .predictionDetails(new ArrayList<>())
                .summaryText(summary.toString())
                .build();
    }

    @Override
    public ReportDto generatePredictionReport(String ticker) {
        Stock stock = stockRepository.findById(ticker)
                .orElseThrow(() -> new ResourceNotFoundException("Stock not found: " + ticker));

        // Generate forecasts for tomorrow, weekly, monthly
        Prediction p1 = marketSimulator.generatePrediction(stock, 1);
        Prediction p7 = marketSimulator.generatePrediction(stock, 7);
        Prediction p30 = marketSimulator.generatePrediction(stock, 30);

        List<PredictionDto> predictionDetails = List.of(p1, p7, p30).stream()
                .map(DtoMapper::toPredictionDto)
                .collect(Collectors.toList());

        // Save them to keep track
        predictionRepository.saveAll(List.of(p1, p7, p30));

        // Generate descriptive summary text
        StringBuilder summary = new StringBuilder();
        summary.append(String.format("AI Forecast Analysis for %s (%s) generated on %s.\n", stock.getName(), stock.getTicker(), LocalDate.now()));
        summary.append(String.format("Current Price: $%s. 1-Day Forecast: $%s (Confidence: %s%%, Rec: %s). ",
                stock.getPrice(), p1.getPredictedPrice(), p1.getConfidenceScore(), p1.getRecommendation()));
        summary.append(String.format("7-Day Forecast: $%s (Confidence: %s%%, Rec: %s). ",
                p7.getPredictedPrice(), p7.getConfidenceScore(), p7.getRecommendation()));
        summary.append(String.format("30-Day Forecast: $%s (Confidence: %s%%, Rec: %s). ",
                p30.getPredictedPrice(), p30.getConfidenceScore(), p30.getRecommendation()));

        summary.append(String.format("\nTrend Narrative: %s", p7.getTrendAnalysis()));

        return ReportDto.builder()
                .title("StockSense AI Market Prediction Report")
                .type("PREDICTION")
                .userName("System")
                .generatedAt(LocalDateTime.now())
                .portfolioDetails(null)
                .predictionDetails(predictionDetails)
                .summaryText(summary.toString())
                .build();
    }
}
