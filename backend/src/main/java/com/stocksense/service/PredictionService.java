package com.stocksense.service;

import com.stocksense.dto.PredictionDto;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface PredictionService {
    PredictionDto getPrediction(String ticker, int horizon);
    List<PredictionDto> getPredictionsForTicker(String ticker);
    PredictionDto runCustomPrediction(String ticker, MultipartFile file);
}
