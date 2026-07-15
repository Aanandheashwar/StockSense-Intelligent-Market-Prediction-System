package com.stocksense.controller;

import com.stocksense.dto.PredictionDto;
import com.stocksense.service.PredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/predictions")
public class PredictionController {

    @Autowired
    PredictionService predictionService;

    @GetMapping("/{ticker}")
    public ResponseEntity<PredictionDto> getPrediction(
            @PathVariable("ticker") String ticker,
            @RequestParam(value = "horizon", defaultValue = "7") int horizon) {
        return ResponseEntity.ok(predictionService.getPrediction(ticker, horizon));
    }

    @GetMapping("/{ticker}/history")
    public ResponseEntity<List<PredictionDto>> getPredictionsHistory(@PathVariable("ticker") String ticker) {
        return ResponseEntity.ok(predictionService.getPredictionsForTicker(ticker));
    }

    @PostMapping("/{ticker}/custom")
    public ResponseEntity<PredictionDto> runCustomPrediction(
            @PathVariable("ticker") String ticker,
            @RequestParam("file") MultipartFile file) {
        PredictionDto predictionDto = predictionService.runCustomPrediction(ticker, file);
        return ResponseEntity.ok(predictionDto);
    }
}
