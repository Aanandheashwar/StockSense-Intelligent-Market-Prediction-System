package com.stocksense.controller;

import com.stocksense.dto.MessageResponse;
import com.stocksense.dto.WatchlistDto;
import com.stocksense.service.WatchlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/watchlists")
public class WatchlistController {

    @Autowired
    WatchlistService watchlistService;

    private String getCurrentUsername() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    @GetMapping
    public ResponseEntity<List<WatchlistDto>> getWatchlists() {
        return ResponseEntity.ok(watchlistService.getWatchlistsByUser(getCurrentUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<WatchlistDto> getWatchlist(@PathVariable("id") Long id) {
        return ResponseEntity.ok(watchlistService.getWatchlistById(id, getCurrentUsername()));
    }

    @PostMapping
    public ResponseEntity<WatchlistDto> createWatchlist(@RequestParam("name") String name) {
        return ResponseEntity.ok(watchlistService.createWatchlist(getCurrentUsername(), name));
    }

    @PostMapping("/{id}/add")
    public ResponseEntity<WatchlistDto> addStock(
            @PathVariable("id") Long id,
            @RequestParam("ticker") String ticker,
            @RequestParam(value = "lowerPrice", required = false) BigDecimal lowerPrice,
            @RequestParam(value = "upperPrice", required = false) BigDecimal upperPrice) {
        return ResponseEntity.ok(watchlistService.addStockToWatchlist(id, getCurrentUsername(), ticker, lowerPrice, upperPrice));
    }

    @PostMapping("/{id}/remove")
    public ResponseEntity<WatchlistDto> removeStock(
            @PathVariable("id") Long id,
            @RequestParam("ticker") String ticker) {
        return ResponseEntity.ok(watchlistService.removeStockFromWatchlist(id, getCurrentUsername(), ticker));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<MessageResponse> deleteWatchlist(@PathVariable("id") Long id) {
        watchlistService.deleteWatchlist(id, getCurrentUsername());
        return ResponseEntity.ok(new MessageResponse("Watchlist deleted successfully!"));
    }
}
