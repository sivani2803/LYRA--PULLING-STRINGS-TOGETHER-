package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.sample.lyra.enums.ResourceOfferStatus;

public record ResourceOfferResponse(

    Long id,
    Long partnerId,
    Long categoryId,
    String categoryName,
    String unit,
    Long areaId,
    String areaName,
    String description,
    BigDecimal totalQty,
    BigDecimal availableQty,
    LocalDateTime availableFrom,
    LocalDateTime availableUntil,
    LocalDateTime expiresAt,
    ResourceOfferStatus status,
    LocalDateTime createdAt

) {
}