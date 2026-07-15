package com.stocksense.serviceImpl;

import com.stocksense.dto.UserDto;
import com.stocksense.entity.*;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.mapper.DtoMapper;
import com.stocksense.repository.*;
import com.stocksense.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminServiceImpl implements AdminService {

    @Autowired
    UserRepository userRepository;

    @Autowired
    StockRepository stockRepository;

    @Autowired
    ActivityLogRepository activityLogRepository;

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(DtoMapper::toUserDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        userRepository.delete(user);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .action("ADMIN_DELETE_USER")
                .description("Admin deleted user account: " + user.getUsername())
                .timestamp(LocalDateTime.now())
                .build());
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public List<ActivityLog> getActivityLogs() {
        return activityLogRepository.findAllByOrderByTimestampDesc();
    }

    @Override
    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void overrideStockPrice(String ticker, BigDecimal newPrice) {
        Stock stock = stockRepository.findById(ticker)
                .orElseThrow(() -> new ResourceNotFoundException("Stock not found with ticker: " + ticker));
        
        BigDecimal oldPrice = stock.getPrice();
        stock.setPrice(newPrice);
        
        // update highs/lows if necessary
        if (newPrice.compareTo(stock.getHighPrice()) > 0) {
            stock.setHighPrice(newPrice);
        }
        if (newPrice.compareTo(stock.getLowPrice()) < 0) {
            stock.setLowPrice(newPrice);
        }

        stockRepository.save(stock);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .action("ADMIN_OVERRIDE_STOCK")
                .description("Admin overrode ticker " + ticker + " price from $" + oldPrice + " to $" + newPrice)
                .timestamp(LocalDateTime.now())
                .build());
    }
}
