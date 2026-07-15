package com.stocksense.repository;

import com.stocksense.entity.Prediction;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PredictionRepository extends MongoRepository<Prediction, Long> {
    List<Prediction> findByTicker(String ticker);
    Optional<Prediction> findFirstByTickerAndForecastHorizonOrderByPredictionDateDesc(String ticker, Integer forecastHorizon);
}
