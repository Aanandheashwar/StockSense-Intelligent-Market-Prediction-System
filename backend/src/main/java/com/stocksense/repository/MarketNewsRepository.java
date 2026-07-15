package com.stocksense.repository;

import com.stocksense.entity.MarketNews;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MarketNewsRepository extends MongoRepository<MarketNews, Long> {
    List<MarketNews> findAllByOrderByPublishDateDesc();
    
    @Query(value = "{ 'relatedTickers': { '$regex': ?0, '$options': 'i' } }", sort = "{ 'publishDate': -1 }")
    List<MarketNews> findByRelatedTickersContaining(String ticker);
}
