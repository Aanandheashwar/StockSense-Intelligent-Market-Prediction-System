package com.stocksense.service;

import com.stocksense.dto.UserDto;
import com.stocksense.entity.ActivityLog;
import java.math.BigDecimal;
import java.util.List;

public interface AdminService {
    List<UserDto> getAllUsers();
    void deleteUser(Long id);
    List<ActivityLog> getActivityLogs();
    void overrideStockPrice(String ticker, BigDecimal newPrice);
}
