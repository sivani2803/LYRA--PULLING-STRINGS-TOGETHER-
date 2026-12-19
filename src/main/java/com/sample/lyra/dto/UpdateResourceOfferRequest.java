package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.*;

public record UpdateResourceOfferRequest(

    @Size(max = 1000)
    String description,

    @DecimalMin("0.01")
    @Digits(integer = 10, fraction = 2)
    BigDecimal totalQty,

    LocalDateTime availableUntil,

    Boolean close

) {
}