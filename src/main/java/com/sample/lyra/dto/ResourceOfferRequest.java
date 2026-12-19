package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.*;

public record ResourceOfferRequest(

    @NotNull
    @Positive
    Long categoryId,

    @NotNull
    @Positive
    Long areaId,

    @Size(max = 1000)
    String description,

    @NotNull
    @DecimalMin("0.01")
    @Digits(integer = 10, fraction = 2)
    BigDecimal totalQty,

    LocalDateTime availableFrom,

    @NotNull
    LocalDateTime availableUntil,

    LocalDateTime expiresAt

) {
}