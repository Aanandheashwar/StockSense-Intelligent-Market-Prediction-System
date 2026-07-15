package com.stocksense.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "activity_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActivityLog {
    @Id
    private Long id;

    @DBRef
    private User user;

    private String action; // e.g. "LOGIN", "BUY_STOCK", "UPDATE_PROFILE"
    private String description;
    private LocalDateTime timestamp;
}
