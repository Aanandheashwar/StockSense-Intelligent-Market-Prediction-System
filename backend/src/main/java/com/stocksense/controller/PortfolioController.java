package com.stocksense.controller;

import com.stocksense.dto.MessageResponse;
import com.stocksense.dto.PortfolioDto;
import com.stocksense.dto.TransactionRequest;
import com.stocksense.service.PortfolioService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/portfolios")
public class PortfolioController {

    @Autowired
    PortfolioService portfolioService;

    private String getCurrentUsername() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    @GetMapping
    public ResponseEntity<List<PortfolioDto>> getPortfolios() {
        return ResponseEntity.ok(portfolioService.getPortfoliosByUser(getCurrentUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PortfolioDto> getPortfolio(@PathVariable("id") Long id) {
        return ResponseEntity.ok(portfolioService.getPortfolioById(id, getCurrentUsername()));
    }

    @PostMapping
    public ResponseEntity<PortfolioDto> createPortfolio(
            @RequestParam("name") String name,
            @RequestParam(value = "description", defaultValue = "") String description) {
        return ResponseEntity.ok(portfolioService.createPortfolio(getCurrentUsername(), name, description));
    }

    @PostMapping("/{id}/buy")
    public ResponseEntity<PortfolioDto> buyStock(
            @PathVariable("id") Long id,
            @Valid @RequestBody TransactionRequest request) {
        return ResponseEntity.ok(portfolioService.buyStock(id, getCurrentUsername(), request));
    }

    @PostMapping("/{id}/sell")
    public ResponseEntity<PortfolioDto> sellStock(
            @PathVariable("id") Long id,
            @Valid @RequestBody TransactionRequest request) {
        return ResponseEntity.ok(portfolioService.sellStock(id, getCurrentUsername(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<MessageResponse> deletePortfolio(@PathVariable("id") Long id) {
        portfolioService.deletePortfolio(id, getCurrentUsername());
        return ResponseEntity.ok(new MessageResponse("Portfolio deleted successfully!"));
    }
}
