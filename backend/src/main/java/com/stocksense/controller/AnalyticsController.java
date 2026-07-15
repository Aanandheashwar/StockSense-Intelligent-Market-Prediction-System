package com.stocksense.controller;

import com.stocksense.dto.AnalyticsDto;
import com.stocksense.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/analytics")
public class AnalyticsController {

    @Autowired
    AnalyticsService analyticsService;

    @GetMapping("/market")
    public ResponseEntity<AnalyticsDto> getMarketAnalytics() {
        return ResponseEntity.ok(analyticsService.getMarketAnalytics());
    }
}
