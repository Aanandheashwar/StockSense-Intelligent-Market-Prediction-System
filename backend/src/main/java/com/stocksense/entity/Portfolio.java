package com.stocksense.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "portfolios")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Portfolio {
    @Id
    private Long id;

    @DBRef
    private User user;

    private String name;
    private String description;
    private Integer riskScore; // scale 1-100 or 1-10
    private LocalDateTime createdAt;

    @DBRef
    @Builder.Default
    private List<PortfolioItem> items = new ArrayList<>();
}
