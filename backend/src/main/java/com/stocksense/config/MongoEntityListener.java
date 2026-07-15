package com.stocksense.config;

import com.stocksense.entity.*;
import com.stocksense.service.SequenceGeneratorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.mapping.event.AbstractMongoEventListener;
import org.springframework.data.mongodb.core.mapping.event.BeforeConvertEvent;
import org.springframework.stereotype.Component;

@Component
public class MongoEntityListener extends AbstractMongoEventListener<Object> {

    @Autowired
    private SequenceGeneratorService sequenceGenerator;

    @Override
    public void onBeforeConvert(BeforeConvertEvent<Object> event) {
        Object source = event.getSource();

        if (source instanceof User) {
            User entity = (User) source;
            if (entity.getId() == null || entity.getId() < 1) {
                entity.setId(sequenceGenerator.generateSequence(User.class.getSimpleName().toLowerCase() + "_sequence"));
            }
        } else if (source instanceof Role) {
            Role entity = (Role) source;
            if (entity.getId() == null || entity.getId() < 1) {
                entity.setId(sequenceGenerator.generateSequence(Role.class.getSimpleName().toLowerCase() + "_sequence"));
            }
        } else if (source instanceof Portfolio) {
            Portfolio entity = (Portfolio) source;
            if (entity.getId() == null || entity.getId() < 1) {
                entity.setId(sequenceGenerator.generateSequence(Portfolio.class.getSimpleName().toLowerCase() + "_sequence"));
            }
        } else if (source instanceof PortfolioItem) {
            PortfolioItem entity = (PortfolioItem) source;
            if (entity.getId() == null || entity.getId() < 1) {
                entity.setId(sequenceGenerator.generateSequence(PortfolioItem.class.getSimpleName().toLowerCase() + "_sequence"));
            }
        } else if (source instanceof Watchlist) {
            Watchlist entity = (Watchlist) source;
            if (entity.getId() == null || entity.getId() < 1) {
                entity.setId(sequenceGenerator.generateSequence(Watchlist.class.getSimpleName().toLowerCase() + "_sequence"));
            }
        } else if (source instanceof WatchlistItem) {
            WatchlistItem entity = (WatchlistItem) source;
            if (entity.getId() == null || entity.getId() < 1) {
                entity.setId(sequenceGenerator.generateSequence(WatchlistItem.class.getSimpleName().toLowerCase() + "_sequence"));
            }
        } else if (source instanceof Prediction) {
            Prediction entity = (Prediction) source;
            if (entity.getId() == null || entity.getId() < 1) {
                entity.setId(sequenceGenerator.generateSequence(Prediction.class.getSimpleName().toLowerCase() + "_sequence"));
            }
        } else if (source instanceof MarketNews) {
            MarketNews entity = (MarketNews) source;
            if (entity.getId() == null || entity.getId() < 1) {
                entity.setId(sequenceGenerator.generateSequence(MarketNews.class.getSimpleName().toLowerCase() + "_sequence"));
            }
        } else if (source instanceof ActivityLog) {
            ActivityLog entity = (ActivityLog) source;
            if (entity.getId() == null || entity.getId() < 1) {
                entity.setId(sequenceGenerator.generateSequence(ActivityLog.class.getSimpleName().toLowerCase() + "_sequence"));
            }
        }
    }
}
