package com.stocksense.repository;

import com.stocksense.entity.User;
import com.stocksense.entity.Watchlist;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WatchlistRepository extends MongoRepository<Watchlist, Long> {
    List<Watchlist> findByUser(User user);
    Optional<Watchlist> findByIdAndUser(Long id, User user);
    Optional<Watchlist> findByUserAndName(User user, String name);
}
