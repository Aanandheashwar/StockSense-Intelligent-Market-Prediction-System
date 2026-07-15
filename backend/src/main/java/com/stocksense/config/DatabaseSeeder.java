package com.stocksense.config;

import com.stocksense.entity.*;
import com.stocksense.repository.*;
import com.stocksense.util.MarketSimulator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    StockRepository stockRepository;

    @Autowired
    PortfolioRepository portfolioRepository;

    @Autowired
    PortfolioItemRepository portfolioItemRepository;

    @Autowired
    WatchlistRepository watchlistRepository;

    @Autowired
    WatchlistItemRepository watchlistItemRepository;

    @Autowired
    MarketNewsRepository marketNewsRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    MarketSimulator marketSimulator;

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Roles
        if (roleRepository.count() == 0) {
            roleRepository.save(Role.builder().name(ERole.ROLE_USER).build());
            roleRepository.save(Role.builder().name(ERole.ROLE_ADMIN).build());
        }

        Role userRole = roleRepository.findByName(ERole.ROLE_USER).orElse(null);
        Role adminRole = roleRepository.findByName(ERole.ROLE_ADMIN).orElse(null);

        // 2. Seed Default Admin & User
        User seededUser = null;
        if (userRepository.count() == 0) {
            // Admin: admin / admin123
            Set<Role> adminRoles = new HashSet<>();
            adminRoles.add(userRole);
            adminRoles.add(adminRole);
            User admin = User.builder()
                    .username("admin")
                    .email("admin@stocksense.com")
                    .password(encoder.encode("admin123"))
                    .firstName("StockSense")
                    .lastName("Administrator")
                    .avatarUrl("https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120")
                    .themePreference("dark")
                    .build();
            admin.setRoles(adminRoles);
            userRepository.save(admin);

            // User: user / user123
            Set<Role> standardRoles = new HashSet<>();
            standardRoles.add(userRole);
            seededUser = User.builder()
                    .username("user")
                    .email("user@stocksense.com")
                    .password(encoder.encode("user123"))
                    .firstName("Sarah")
                    .lastName("Jenkins")
                    .avatarUrl("https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120")
                    .themePreference("dark")
                    .build();
            seededUser.setRoles(standardRoles);
            seededUser = userRepository.save(seededUser);
        } else {
            seededUser = userRepository.findByUsername("user").orElse(null);
        }

        // 3. Seed Default Stocks
        if (stockRepository.count() == 0) {
            List<Stock> stocks = List.of(
                Stock.builder().ticker("AAPL").name("Apple Inc.").sector("Technology").price(BigDecimal.valueOf(189.30)).prevClose(BigDecimal.valueOf(187.50)).openPrice(BigDecimal.valueOf(188.00)).highPrice(BigDecimal.valueOf(190.58)).lowPrice(BigDecimal.valueOf(187.20)).volume(52000000L).marketCap(BigDecimal.valueOf(2950000000000.0)).peRatio(BigDecimal.valueOf(28.4)).dividendYield(BigDecimal.valueOf(0.51)).beta(BigDecimal.valueOf(1.1)).build(),
                Stock.builder().ticker("MSFT").name("Microsoft Corporation").sector("Technology").price(BigDecimal.valueOf(415.60)).prevClose(BigDecimal.valueOf(412.20)).openPrice(BigDecimal.valueOf(413.00)).highPrice(BigDecimal.valueOf(418.40)).lowPrice(BigDecimal.valueOf(411.50)).volume(24000000L).marketCap(BigDecimal.valueOf(3100000000000.0)).peRatio(BigDecimal.valueOf(35.2)).dividendYield(BigDecimal.valueOf(0.72)).beta(BigDecimal.valueOf(0.9)).build(),
                Stock.builder().ticker("NVDA").name("NVIDIA Corporation").sector("Technology").price(BigDecimal.valueOf(120.40)).prevClose(BigDecimal.valueOf(117.80)).openPrice(BigDecimal.valueOf(118.00)).highPrice(BigDecimal.valueOf(123.10)).lowPrice(BigDecimal.valueOf(116.50)).volume(180000000L).marketCap(BigDecimal.valueOf(2960000000000.0)).peRatio(BigDecimal.valueOf(68.5)).dividendYield(BigDecimal.valueOf(0.03)).beta(BigDecimal.valueOf(1.85)).build(),
                Stock.builder().ticker("TSLA").name("Tesla Inc.").sector("Consumer Discretionary").price(BigDecimal.valueOf(177.90)).prevClose(BigDecimal.valueOf(182.10)).openPrice(BigDecimal.valueOf(181.50)).highPrice(BigDecimal.valueOf(183.40)).lowPrice(BigDecimal.valueOf(175.20)).volume(88000000L).marketCap(BigDecimal.valueOf(560000000000.0)).peRatio(BigDecimal.valueOf(45.1)).dividendYield(BigDecimal.ZERO).beta(BigDecimal.valueOf(1.55)).build(),
                Stock.builder().ticker("AMZN").name("Amazon.com Inc.").sector("Consumer Discretionary").price(BigDecimal.valueOf(185.20)).prevClose(BigDecimal.valueOf(183.40)).openPrice(BigDecimal.valueOf(184.10)).highPrice(BigDecimal.valueOf(187.12)).lowPrice(BigDecimal.valueOf(182.80)).volume(38000000L).marketCap(BigDecimal.valueOf(1920000000000.0)).peRatio(BigDecimal.valueOf(41.3)).dividendYield(BigDecimal.ZERO).beta(BigDecimal.valueOf(1.15)).build(),
                Stock.builder().ticker("GOOGL").name("Alphabet Inc.").sector("Technology").price(BigDecimal.valueOf(173.50)).prevClose(BigDecimal.valueOf(174.10)).openPrice(BigDecimal.valueOf(174.50)).highPrice(BigDecimal.valueOf(176.30)).lowPrice(BigDecimal.valueOf(172.10)).volume(29000000L).marketCap(BigDecimal.valueOf(2150000000000.0)).peRatio(BigDecimal.valueOf(26.2)).dividendYield(BigDecimal.valueOf(0.46)).beta(BigDecimal.valueOf(1.05)).build(),
                Stock.builder().ticker("JPM").name("JPMorgan Chase & Co.").sector("Financials").price(BigDecimal.valueOf(195.40)).prevClose(BigDecimal.valueOf(194.20)).openPrice(BigDecimal.valueOf(194.50)).highPrice(BigDecimal.valueOf(196.80)).lowPrice(BigDecimal.valueOf(193.10)).volume(11000000L).marketCap(BigDecimal.valueOf(560000000000.0)).peRatio(BigDecimal.valueOf(12.1)).dividendYield(BigDecimal.valueOf(2.35)).beta(BigDecimal.valueOf(1.12)).build(),
                Stock.builder().ticker("PFE").name("Pfizer Inc.").sector("Healthcare").price(BigDecimal.valueOf(28.30)).prevClose(BigDecimal.valueOf(28.50)).openPrice(BigDecimal.valueOf(28.60)).highPrice(BigDecimal.valueOf(28.98)).lowPrice(BigDecimal.valueOf(28.10)).volume(32000000L).marketCap(BigDecimal.valueOf(160000000000.0)).peRatio(BigDecimal.valueOf(15.4)).dividendYield(BigDecimal.valueOf(5.94)).beta(BigDecimal.valueOf(0.62)).build(),
                Stock.builder().ticker("XOM").name("Exxon Mobil Corp.").sector("Energy").price(BigDecimal.valueOf(115.20)).prevClose(BigDecimal.valueOf(116.80)).openPrice(BigDecimal.valueOf(116.50)).highPrice(BigDecimal.valueOf(117.20)).lowPrice(BigDecimal.valueOf(114.60)).volume(16000000L).marketCap(BigDecimal.valueOf(510000000000.0)).peRatio(BigDecimal.valueOf(13.4)).dividendYield(BigDecimal.valueOf(3.30)).beta(BigDecimal.valueOf(0.95)).build(),
                Stock.builder().ticker("NEE").name("NextEra Energy Inc.").sector("Utilities").price(BigDecimal.valueOf(72.80)).prevClose(BigDecimal.valueOf(72.10)).openPrice(BigDecimal.valueOf(72.00)).highPrice(BigDecimal.valueOf(73.50)).lowPrice(BigDecimal.valueOf(71.80)).volume(9500000L).marketCap(BigDecimal.valueOf(150000000000.0)).peRatio(BigDecimal.valueOf(18.2)).dividendYield(BigDecimal.valueOf(2.83)).beta(BigDecimal.valueOf(0.45)).build()
            );
            stockRepository.saveAll(stocks);
        }

        // 4. Seed News
        if (marketNewsRepository.count() == 0) {
            List<Stock> stocks = stockRepository.findAll();
            marketNewsRepository.saveAll(marketSimulator.generateNews(stocks));
        }

        // 5. Seed Portfolio and Items for default User
        if (seededUser != null && portfolioRepository.findByUser(seededUser).isEmpty()) {
            Portfolio portfolio = Portfolio.builder()
                    .user(seededUser)
                    .name("Main Growth Fund")
                    .description("Long term accumulation portfolio of primary tech and growth listings.")
                    .riskScore(68)
                    .createdAt(LocalDateTime.now())
                    .build();
            portfolio = portfolioRepository.save(portfolio);

            PortfolioItem item1 = PortfolioItem.builder().portfolio(portfolio).stockTicker("AAPL").quantity(BigDecimal.valueOf(25)).buyPrice(BigDecimal.valueOf(175.20)).purchaseDate(LocalDate.now().minusDays(30)).build();
            PortfolioItem item2 = PortfolioItem.builder().portfolio(portfolio).stockTicker("MSFT").quantity(BigDecimal.valueOf(12)).buyPrice(BigDecimal.valueOf(390.10)).purchaseDate(LocalDate.now().minusDays(15)).build();
            PortfolioItem item3 = PortfolioItem.builder().portfolio(portfolio).stockTicker("NVDA").quantity(BigDecimal.valueOf(40)).buyPrice(BigDecimal.valueOf(105.40)).purchaseDate(LocalDate.now().minusDays(10)).build();
            
            portfolioItemRepository.saveAll(List.of(item1, item2, item3));
        }

        // 6. Seed Watchlist for default User
        if (seededUser != null && watchlistRepository.findByUser(seededUser).isEmpty()) {
            Watchlist watchlist = Watchlist.builder()
                    .user(seededUser)
                    .name("Tech Core")
                    .build();
            watchlist = watchlistRepository.save(watchlist);

            WatchlistItem item1 = WatchlistItem.builder().watchlist(watchlist).stockTicker("AAPL").targetPriceLower(BigDecimal.valueOf(180)).targetPriceUpper(BigDecimal.valueOf(200)).build();
            WatchlistItem item2 = WatchlistItem.builder().watchlist(watchlist).stockTicker("TSLA").targetPriceLower(BigDecimal.valueOf(160)).targetPriceUpper(BigDecimal.valueOf(200)).build();
            WatchlistItem item3 = WatchlistItem.builder().watchlist(watchlist).stockTicker("NVDA").targetPriceLower(BigDecimal.valueOf(100)).targetPriceUpper(BigDecimal.valueOf(130)).build();
            
            watchlistItemRepository.saveAll(List.of(item1, item2, item3));
        }
    }
}
