package com.stocksense.serviceImpl;

import com.stocksense.dto.PortfolioDto;
import com.stocksense.dto.TransactionRequest;
import com.stocksense.entity.*;
import com.stocksense.exception.BadRequestException;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.mapper.DtoMapper;
import com.stocksense.repository.*;
import com.stocksense.service.PortfolioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PortfolioServiceImpl implements PortfolioService {

    @Autowired
    PortfolioRepository portfolioRepository;

    @Autowired
    PortfolioItemRepository portfolioItemRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    StockRepository stockRepository;

    @Autowired
    ActivityLogRepository activityLogRepository;

    private User getUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));
    }

    private Portfolio getPortfolioEntity(Long id, String username) {
        User user = getUser(username);
        return portfolioRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio not found with id: " + id));
    }

    @Override
    public List<PortfolioDto> getPortfoliosByUser(String username) {
        User user = getUser(username);
        List<Stock> allStocks = stockRepository.findAll();
        return portfolioRepository.findByUser(user).stream()
                .map(p -> DtoMapper.toPortfolioDto(p, allStocks))
                .collect(Collectors.toList());
    }

    @Override
    public PortfolioDto getPortfolioById(Long id, String username) {
        Portfolio portfolio = getPortfolioEntity(id, username);
        List<Stock> allStocks = stockRepository.findAll();
        return DtoMapper.toPortfolioDto(portfolio, allStocks);
    }

    @Override
    @Transactional
    public PortfolioDto createPortfolio(String username, String name, String description) {
        User user = getUser(username);
        
        Portfolio portfolio = Portfolio.builder()
                .user(user)
                .name(name)
                .description(description)
                .riskScore(30) // baseline starter risk score
                .createdAt(LocalDateTime.now())
                .build();
        
        portfolio = portfolioRepository.save(portfolio);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .user(user)
                .action("CREATE_PORTFOLIO")
                .description("Portfolio created: " + name)
                .timestamp(LocalDateTime.now())
                .build());

        return DtoMapper.toPortfolioDto(portfolio, stockRepository.findAll());
    }

    @Override
    @Transactional
    public PortfolioDto buyStock(Long portfolioId, String username, TransactionRequest request) {
        Portfolio portfolio = getPortfolioEntity(portfolioId, username);
        Stock stock = stockRepository.findById(request.getTicker())
                .orElseThrow(() -> new ResourceNotFoundException("Stock not found with ticker: " + request.getTicker()));

        Optional<PortfolioItem> existingItemOpt = portfolio.getItems().stream()
                .filter(item -> item.getStockTicker().equals(request.getTicker()))
                .findFirst();

        if (existingItemOpt.isPresent()) {
            PortfolioItem item = existingItemOpt.get();
            BigDecimal totalQuantity = item.getQuantity().add(request.getQuantity());
            
            // Average cost = (Q1*P1 + Q2*P2) / (Q1+Q2)
            BigDecimal totalCost = (item.getQuantity().multiply(item.getBuyPrice()))
                    .add(request.getQuantity().multiply(request.getPrice()));
            
            BigDecimal avgPrice = totalCost.divide(totalQuantity, 4, RoundingMode.HALF_UP);
            
            item.setQuantity(totalQuantity);
            item.setBuyPrice(avgPrice);
            portfolioItemRepository.save(item);
        } else {
            PortfolioItem newItem = PortfolioItem.builder()
                    .portfolio(portfolio)
                    .stockTicker(request.getTicker())
                    .quantity(request.getQuantity())
                    .buyPrice(request.getPrice())
                    .purchaseDate(LocalDate.now())
                    .build();
            portfolio.getItems().add(newItem);
            portfolioItemRepository.save(newItem);
        }

        recalculateRiskScore(portfolio);
        portfolio = portfolioRepository.save(portfolio);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .user(portfolio.getUser())
                .action("BUY_STOCK")
                .description("Purchased " + request.getQuantity() + " shares of " + request.getTicker() + " at $" + request.getPrice())
                .timestamp(LocalDateTime.now())
                .build());

        return DtoMapper.toPortfolioDto(portfolio, stockRepository.findAll());
    }

    @Override
    @Transactional
    public PortfolioDto sellStock(Long portfolioId, String username, TransactionRequest request) {
        Portfolio portfolio = getPortfolioEntity(portfolioId, username);
        Stock stock = stockRepository.findById(request.getTicker())
                .orElseThrow(() -> new ResourceNotFoundException("Stock not found with ticker: " + request.getTicker()));

        PortfolioItem item = portfolio.getItems().stream()
                .filter(i -> i.getStockTicker().equals(request.getTicker()))
                .findFirst()
                .orElseThrow(() -> new BadRequestException("You do not hold stock: " + request.getTicker()));

        if (item.getQuantity().compareTo(request.getQuantity()) < 0) {
            throw new BadRequestException("Insufficient quantity to sell. Holding: " + item.getQuantity() + ", requested: " + request.getQuantity());
        }

        BigDecimal remainingQuantity = item.getQuantity().subtract(request.getQuantity());
        if (remainingQuantity.compareTo(BigDecimal.ZERO) == 0) {
            portfolio.getItems().remove(item);
            portfolioItemRepository.delete(item);
        } else {
            item.setQuantity(remainingQuantity);
            portfolioItemRepository.save(item);
        }

        recalculateRiskScore(portfolio);
        portfolio = portfolioRepository.save(portfolio);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .user(portfolio.getUser())
                .action("SELL_STOCK")
                .description("Sold " + request.getQuantity() + " shares of " + request.getTicker() + " at $" + request.getPrice())
                .timestamp(LocalDateTime.now())
                .build());

        return DtoMapper.toPortfolioDto(portfolio, stockRepository.findAll());
    }

    @Override
    @Transactional
    public void deletePortfolio(Long id, String username) {
        Portfolio portfolio = getPortfolioEntity(id, username);
        portfolioRepository.delete(portfolio);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .user(portfolio.getUser())
                .action("DELETE_PORTFOLIO")
                .description("Deleted portfolio: " + portfolio.getName())
                .timestamp(LocalDateTime.now())
                .build());
    }

    private void recalculateRiskScore(Portfolio portfolio) {
        if (portfolio.getItems().isEmpty()) {
            portfolio.setRiskScore(10);
            return;
        }

        // Calculate a simulated risk index based on stock betas
        double weightedBetaSum = 0;
        double totalQty = 0;

        List<Stock> stocks = stockRepository.findAll();
        for (PortfolioItem item : portfolio.getItems()) {
            Stock stock = stocks.stream()
                    .filter(s -> s.getTicker().equals(item.getStockTicker()))
                    .findFirst().orElse(null);
            
            double beta = stock != null && stock.getBeta() != null ? stock.getBeta().doubleValue() : 1.0;
            double qty = item.getQuantity().doubleValue();
            
            weightedBetaSum += beta * qty;
            totalQty += qty;
        }

        double averageBeta = totalQty > 0 ? weightedBetaSum / totalQty : 1.0;
        
        // Map beta to 1-100 risk score. Standard beta is 1.0.
        // Beta 0.5 -> score 20, Beta 1.0 -> score 50, Beta 1.5 -> score 80
        int score = (int) (averageBeta * 50);
        if (score > 100) score = 100;
        if (score < 1) score = 1;

        portfolio.setRiskScore(score);
    }
}
