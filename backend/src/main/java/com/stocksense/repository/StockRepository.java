package com.stocksense.repository;

import com.stocksense.entity.Stock;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockRepository extends MongoRepository<Stock, String> {
    List<Stock> findBySector(String sector);
    
    @Query("{ '$or': [ { '_id': { '$regex': ?0, '$options': 'i' } }, { 'name': { '$regex': ?0, '$options': 'i' } } ] }")
    List<Stock> searchStocks(String query);
}
