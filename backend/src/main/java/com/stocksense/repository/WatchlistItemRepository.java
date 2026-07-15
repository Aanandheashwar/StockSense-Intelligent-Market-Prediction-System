package com.stocksense.repository;

import com.stocksense.entity.WatchlistItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WatchlistItemRepository extends MongoRepository<WatchlistItem, Long> {
    List<WatchlistItem> findByWatchlistId(Long watchlistId);
    Optional<WatchlistItem> findByWatchlistIdAndStockTicker(Long watchlistId, String stockTicker);
}
