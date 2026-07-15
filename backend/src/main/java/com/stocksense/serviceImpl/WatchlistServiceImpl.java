package com.stocksense.serviceImpl;

import com.stocksense.dto.WatchlistDto;
import com.stocksense.entity.*;
import com.stocksense.exception.BadRequestException;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.mapper.DtoMapper;
import com.stocksense.repository.*;
import com.stocksense.service.WatchlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class WatchlistServiceImpl implements WatchlistService {

    @Autowired
    WatchlistRepository watchlistRepository;

    @Autowired
    WatchlistItemRepository watchlistItemRepository;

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

    private Watchlist getWatchlistEntity(Long id, String username) {
        User user = getUser(username);
        return watchlistRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Watchlist not found with id: " + id));
    }

    @Override
    public List<WatchlistDto> getWatchlistsByUser(String username) {
        User user = getUser(username);
        List<Stock> allStocks = stockRepository.findAll();
        return watchlistRepository.findByUser(user).stream()
                .map(w -> DtoMapper.toWatchlistDto(w, allStocks))
                .collect(Collectors.toList());
    }

    @Override
    public WatchlistDto getWatchlistById(Long id, String username) {
        Watchlist watchlist = getWatchlistEntity(id, username);
        List<Stock> allStocks = stockRepository.findAll();
        return DtoMapper.toWatchlistDto(watchlist, allStocks);
    }

    @Override
    @Transactional
    public WatchlistDto createWatchlist(String username, String name) {
        User user = getUser(username);
        
        Optional<Watchlist> existing = watchlistRepository.findByUserAndName(user, name);
        if (existing.isPresent()) {
            throw new BadRequestException("Watchlist with name '" + name + "' already exists");
        }

        Watchlist watchlist = Watchlist.builder()
                .user(user)
                .name(name)
                .build();

        watchlist = watchlistRepository.save(watchlist);
        
        return DtoMapper.toWatchlistDto(watchlist, stockRepository.findAll());
    }

    @Override
    @Transactional
    public WatchlistDto addStockToWatchlist(Long id, String username, String ticker, BigDecimal lowerBound, BigDecimal upperBound) {
        Watchlist watchlist = getWatchlistEntity(id, username);
        Stock stock = stockRepository.findById(ticker)
                .orElseThrow(() -> new ResourceNotFoundException("Stock not found with ticker: " + ticker));

        Optional<WatchlistItem> existingItemOpt = watchlist.getItems().stream()
                .filter(item -> item.getStockTicker().equals(ticker))
                .findFirst();

        if (existingItemOpt.isPresent()) {
            WatchlistItem item = existingItemOpt.get();
            item.setTargetPriceLower(lowerBound);
            item.setTargetPriceUpper(upperBound);
            watchlistItemRepository.save(item);
        } else {
            WatchlistItem item = WatchlistItem.builder()
                    .watchlist(watchlist)
                    .stockTicker(ticker)
                    .targetPriceLower(lowerBound)
                    .targetPriceUpper(upperBound)
                    .build();
            watchlist.getItems().add(item);
            watchlistItemRepository.save(item);
        }

        watchlist = watchlistRepository.save(watchlist);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .user(watchlist.getUser())
                .action("WATCHLIST_ADD")
                .description("Added " + ticker + " to watchlist " + watchlist.getName())
                .timestamp(LocalDateTime.now())
                .build());

        return DtoMapper.toWatchlistDto(watchlist, stockRepository.findAll());
    }

    @Override
    @Transactional
    public WatchlistDto removeStockFromWatchlist(Long id, String username, String ticker) {
        Watchlist watchlist = getWatchlistEntity(id, username);

        WatchlistItem item = watchlist.getItems().stream()
                .filter(i -> i.getStockTicker().equals(ticker))
                .findFirst()
                .orElseThrow(() -> new BadRequestException("Stock not found in this watchlist: " + ticker));

        watchlist.getItems().remove(item);
        watchlistItemRepository.delete(item);

        watchlist = watchlistRepository.save(watchlist);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .user(watchlist.getUser())
                .action("WATCHLIST_REMOVE")
                .description("Removed " + ticker + " from watchlist " + watchlist.getName())
                .timestamp(LocalDateTime.now())
                .build());

        return DtoMapper.toWatchlistDto(watchlist, stockRepository.findAll());
    }

    @Override
    @Transactional
    public void deleteWatchlist(Long id, String username) {
        Watchlist watchlist = getWatchlistEntity(id, username);
        watchlistRepository.delete(watchlist);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .user(watchlist.getUser())
                .action("WATCHLIST_DELETE")
                .description("Deleted watchlist: " + watchlist.getName())
                .timestamp(LocalDateTime.now())
                .build());
    }
}
