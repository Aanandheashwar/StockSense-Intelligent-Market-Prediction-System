package com.stocksense.controller;

import com.stocksense.dto.MessageResponse;
import com.stocksense.dto.UserDto;
import com.stocksense.entity.ActivityLog;
import com.stocksense.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    AdminService adminService;

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<MessageResponse> deleteUser(@PathVariable("id") Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok(new MessageResponse("User deleted successfully by administrator."));
    }

    @GetMapping("/logs")
    public ResponseEntity<List<ActivityLog>> getActivityLogs() {
        return ResponseEntity.ok(adminService.getActivityLogs());
    }

    @PostMapping("/stocks/{ticker}/override")
    public ResponseEntity<MessageResponse> overrideStockPrice(
            @PathVariable("ticker") String ticker,
            @RequestParam("price") BigDecimal price) {
        adminService.overrideStockPrice(ticker, price);
        return ResponseEntity.ok(new MessageResponse("Stock price overrode successfully to $" + price));
    }
}
