package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ResourceMatchResponse(

    Long offerId,
    Long partnerId,
    String organizationName,
    String categoryName,
    String areaName,
    String unit,
    BigDecimal availableQty,
    BigDecimal suggestedQty,
    LocalDateTime availableUntil,
    LocalDateTime expiresAt,
    LocalDateTime latestDeliveryDeadline

) {
}