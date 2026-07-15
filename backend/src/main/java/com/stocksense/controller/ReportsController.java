package com.stocksense.controller;

import com.stocksense.dto.ReportDto;
import com.stocksense.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportsController {

    @Autowired
    ReportService reportService;

    private String getCurrentUsername() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    @GetMapping("/portfolio/{portfolioId}")
    public ResponseEntity<ReportDto> getPortfolioReport(@PathVariable("portfolioId") Long portfolioId) {
        return ResponseEntity.ok(reportService.generatePortfolioReport(portfolioId, getCurrentUsername()));
    }

    @GetMapping("/prediction/{ticker}")
    public ResponseEntity<ReportDto> getPredictionReport(@PathVariable("ticker") String ticker) {
        return ResponseEntity.ok(reportService.generatePredictionReport(ticker));
    }
}
