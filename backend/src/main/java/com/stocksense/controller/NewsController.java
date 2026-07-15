package com.stocksense.controller;

import com.stocksense.dto.MarketNewsDto;
import com.stocksense.service.NewsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/news")
public class NewsController {

    @Autowired
    NewsService newsService;

    @GetMapping
    public ResponseEntity<List<MarketNewsDto>> getNews(
            @RequestParam(value = "ticker", required = false) String ticker) {
        if (ticker != null && !ticker.trim().isEmpty()) {
            return ResponseEntity.ok(newsService.getNewsByTicker(ticker));
        }
        return ResponseEntity.ok(newsService.getNews());
    }
}
