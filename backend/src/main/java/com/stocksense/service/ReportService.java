package com.stocksense.service;

import com.stocksense.dto.ReportDto;

public interface ReportService {
    ReportDto generatePortfolioReport(Long portfolioId, String username);
    ReportDto generatePredictionReport(String ticker);
}
