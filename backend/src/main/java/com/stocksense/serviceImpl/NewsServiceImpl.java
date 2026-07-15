package com.stocksense.serviceImpl;

import com.stocksense.dto.MarketNewsDto;
import com.stocksense.entity.MarketNews;
import com.stocksense.mapper.DtoMapper;
import com.stocksense.repository.MarketNewsRepository;
import com.stocksense.service.NewsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NewsServiceImpl implements NewsService {

    @Autowired
    MarketNewsRepository marketNewsRepository;

    @Override
    public List<MarketNewsDto> getNews() {
        return marketNewsRepository.findAllByOrderByPublishDateDesc().stream()
                .map(DtoMapper::toMarketNewsDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<MarketNewsDto> getNewsByTicker(String ticker) {
        return marketNewsRepository.findByRelatedTickersContaining(ticker).stream()
                .map(DtoMapper::toMarketNewsDto)
                .collect(Collectors.toList());
    }
}
