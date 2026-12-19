package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.sample.lyra.enums.Urgency;

import jakarta.validation.constraints.*;

public record AidNeedRequest(

    @NotNull
    @Positive
    Long categoryId,

    @NotNull
    @Positive
    Long areaId,

    @NotBlank
    @Size(max = 2000)
    String description,

    @NotNull
    @DecimalMin("0.01")
    @Digits(integer = 10, fraction = 2)
    BigDecimal requestedQty,

    @Size(max = 30)
    String groupSizeBand,

    @NotNull
    Urgency urgency,

    @NotNull
    @Future
    LocalDateTime validUntil

) {
}