package com.stocksense.serviceImpl;

import com.stocksense.dto.PredictionDto;
import com.stocksense.entity.Prediction;
import com.stocksense.entity.Stock;
import com.stocksense.exception.BadRequestException;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.mapper.DtoMapper;
import com.stocksense.repository.PredictionRepository;
import com.stocksense.repository.StockRepository;
import com.stocksense.service.PredictionService;
import com.stocksense.util.MarketSimulator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PredictionServiceImpl implements PredictionService {

    @Autowired
    PredictionRepository predictionRepository;

    @Autowired
    StockRepository stockRepository;

    @Autowired
    MarketSimulator marketSimulator;

    @Override
    @Transactional
    public PredictionDto getPrediction(String ticker, int horizon) {
        Stock stock = stockRepository.findById(ticker)
                .orElseThrow(() -> new ResourceNotFoundException("Stock not found with ticker: " + ticker));
        
        // Generate new prediction using the simulator
        Prediction prediction = marketSimulator.generatePrediction(stock, horizon);
        prediction = predictionRepository.save(prediction);
        
        return DtoMapper.toPredictionDto(prediction);
    }

    @Override
    public List<PredictionDto> getPredictionsForTicker(String ticker) {
        // Ensure stock exists
        if (!stockRepository.existsById(ticker)) {
            throw new ResourceNotFoundException("Stock not found with ticker: " + ticker);
        }
        
        return predictionRepository.findByTicker(ticker).stream()
                .map(DtoMapper::toPredictionDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PredictionDto runCustomPrediction(String ticker, MultipartFile file) {
        Stock stock = stockRepository.findById(ticker)
                .orElseThrow(() -> new ResourceNotFoundException("Stock not found with ticker: " + ticker));

        if (file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }

        List<Double> closePrices = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String line;
            boolean isHeader = true;
            int closeIndex = -1;
            
            while ((line = br.readLine()) != null) {
                String[] tokens = line.split(",");
                if (isHeader) {
                    isHeader = false;
                    // Find header containing 'close' or 'price'
                    for (int i = 0; i < tokens.length; i++) {
                        String col = tokens[i].trim().toLowerCase();
                        if (col.contains("close") || col.contains("price") || col.contains("val")) {
                            closeIndex = i;
                            break;
                        }
                    }
                    if (closeIndex == -1) {
                        // Fallback
                        closeIndex = tokens.length > 4 ? 4 : (tokens.length > 1 ? 1 : 0);
                    }
                    continue;
                }
                
                if (tokens.length > closeIndex) {
                    try {
                        closePrices.add(Double.parseDouble(tokens[closeIndex].trim()));
                    } catch (NumberFormatException ignored) {}
                }
            }
        } catch (Exception e) {
            throw new BadRequestException("Failed to parse CSV file: " + e.getMessage());
        }

        if (closePrices.isEmpty()) {
            throw new BadRequestException("No valid numerical close prices could be parsed from the CSV");
        }

        // Calculate simple metrics based on uploaded CSV data
        double sum = 0;
        for (double p : closePrices) sum += p;
        double avg = sum / closePrices.size();
        
        double latestPrice = closePrices.get(closePrices.size() - 1);
        double diffPct = (latestPrice - avg) / avg;
        
        // Simulating predictions
        double forecastPct = diffPct * 0.5 + 0.02; // project trend
        double predictedPriceVal = latestPrice * (1 + forecastPct);
        
        String recommendation = forecastPct > 0.015 ? "BUY" : (forecastPct < -0.015 ? "SELL" : "HOLD");
        double confidence = 80.0 + Math.abs(forecastPct) * 10;
        if (confidence > 96.0) confidence = 96.0;
        
        Prediction prediction = Prediction.builder()
                .ticker(stock.getTicker())
                .predictionDate(LocalDate.now().plusDays(7)) // default to 7-day horizon
                .forecastHorizon(7)
                .predictedPrice(BigDecimal.valueOf(predictedPriceVal).setScale(2, RoundingMode.HALF_UP))
                .confidenceScore(BigDecimal.valueOf(confidence).setScale(2, RoundingMode.HALF_UP))
                .recommendation(recommendation)
                .riskLevel("MEDIUM")
                .trendAnalysis("AI Custom Model executed on " + closePrices.size() + " data points uploaded. Baseline average is $" + String.format("%.2f", avg) + " with latest close of $" + latestPrice + ". Forecast predicts a 7-day target price of $" + String.format("%.2f", predictedPriceVal) + ".")
                .build();

        prediction = predictionRepository.save(prediction);
        return DtoMapper.toPredictionDto(prediction);
    }
}
