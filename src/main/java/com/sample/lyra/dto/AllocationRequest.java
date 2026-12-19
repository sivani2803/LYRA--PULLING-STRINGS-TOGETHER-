package com.sample.lyra.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.*;

public record AllocationRequest(

    @NotNull
    @Positive
    Long offerId,

    @NotNull
    @DecimalMin("0.01")
    @Digits(integer = 10, fraction = 2)
    BigDecimal allocatedQty

) {
}