package com.stocksense.service;

import com.stocksense.dto.PortfolioDto;
import com.stocksense.dto.TransactionRequest;

import java.util.List;

public interface PortfolioService {
    List<PortfolioDto> getPortfoliosByUser(String username);
    PortfolioDto getPortfolioById(Long id, String username);
    PortfolioDto createPortfolio(String username, String name, String description);
    PortfolioDto buyStock(Long portfolioId, String username, TransactionRequest request);
    PortfolioDto sellStock(Long portfolioId, String username, TransactionRequest request);
    void deletePortfolio(Long id, String username);
}
