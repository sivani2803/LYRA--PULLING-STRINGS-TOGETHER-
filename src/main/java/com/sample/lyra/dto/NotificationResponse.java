package com.sample.lyra.dto;

import java.time.LocalDateTime;

public record NotificationResponse(

    Long id,
    String notificationType,
    String message,
    boolean read,
    LocalDateTime readAt,
    LocalDateTime createdAt

) {
}